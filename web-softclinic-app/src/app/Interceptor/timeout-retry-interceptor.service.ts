import { Injectable } from "@angular/core";
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from "@angular/common/http";
import { Observable, from, throwError } from "rxjs";
import { catchError, switchMap, timeout } from "rxjs/operators";
import Swal, { SweetAlertResult } from "sweetalert2";
import { ResourceTranslationService } from "pck-general-components";

@Injectable()
export class TimeoutRetryInterceptor implements HttpInterceptor {
  private readonly defaultTimeoutMs = 30000;
  private readonly skipTimeoutHeader = "X-Skip-Request-Timeout";
  private readonly customTimeoutHeader = "X-Request-Timeout-Ms";

  /**
   * Known long-running APIs are excluded from strict 30s timeout.
   * Additional exclusions can be added here without touching feature screens.
   */
  private readonly skipTimeoutUrlKeywords: string[] = [
    "/searchengine/getmisreport",
    "/visitEntry/GetDynamicSoapnoteReport",
  ];

  constructor(private translationService: ResourceTranslationService) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler,
  ): Observable<HttpEvent<any>> {
    const skipByHeader = req.headers.has(this.skipTimeoutHeader);
    const skipByUrl = this.skipTimeoutUrlKeywords.some((k) =>
      req.url.includes(k),
    );

    const timeoutHeaderValue = req.headers.get(this.customTimeoutHeader);
    const parsedTimeoutMs = Number(timeoutHeaderValue);
    const timeoutMs =
      Number.isFinite(parsedTimeoutMs) && parsedTimeoutMs > 0
        ? parsedTimeoutMs
        : this.defaultTimeoutMs;

    const sanitizedRequest = req.clone({
      headers: req.headers
        .delete(this.skipTimeoutHeader)
        .delete(this.customTimeoutHeader),
    });

    if (skipByHeader || skipByUrl) {
      return next.handle(sanitizedRequest);
    }

    return this.sendWithTimeoutPolicy(sanitizedRequest, next, timeoutMs, false);
  }

  private sendWithTimeoutPolicy(
    req: HttpRequest<any>,
    next: HttpHandler,
    timeoutMs: number,
    hasRetriedOnce: boolean,
  ): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      timeout(timeoutMs),
      catchError((err) => {
        if (!this.isTimeoutError(err)) {
          return throwError(err);
        }

        // Non-idempotent writes (POST/PUT/PATCH/DELETE) must NOT be re-fired
        // on timeout — the original request may have committed server-side
        // and a retry would create duplicate rows (#5622: duplicate IPD
        // settlement receipts). Surface the timeout to the caller instead.
        if (!this.isIdempotentMethod(req)) {
          return throwError(this.createCancelledTimeoutError(req, timeoutMs));
        }

        // First timeout: retry once silently.
        if (!hasRetriedOnce) {
          return this.sendWithTimeoutPolicy(req, next, timeoutMs, true);
        }

        // Second timeout: ask user whether to retry or cancel.
        return from(this.showTimeoutPrompt()).pipe(
          switchMap((result: SweetAlertResult) => {
            if (result && result.isConfirmed) {
              return this.sendWithTimeoutPolicy(req, next, timeoutMs, false);
            }
            return throwError(this.createCancelledTimeoutError(req, timeoutMs));
          }),
        );
      }),
    );
  }

  private isIdempotentMethod(req: HttpRequest<any>): boolean {
    const method = (req.method || "").toUpperCase();
    return method === "GET" || method === "HEAD" || method === "OPTIONS";
  }

  private isTimeoutError(err: any): boolean {
    return (
      (err && err.name === "TimeoutError") ||
      (err instanceof HttpErrorResponse && err.status === 0 && !navigator.onLine)
    );
  }

  private createCancelledTimeoutError(
    req: HttpRequest<any>,
    timeoutMs: number,
  ): Error {
    const error: any = new Error(
      `Request cancelled after timeout (${timeoutMs}ms): ${req.url}`,
    );
    error.name = "RequestTimeoutCancelledError";
    error.url = req.url;
    error.status = 408;
    return error;
  }

  private showTimeoutPrompt(): Promise<SweetAlertResult> {
    const title =
      this.translationService.translate("Swal.requestTimeoutTitle") ||
      "Request Timed Out";
    const text =
      this.translationService.translate("Swal.requestTimeoutText") ||
      "The server did not respond in time.";
    const retryText =
      this.translationService.translate("Swal.requestTimeoutRetryButton") ||
      "Retry";
    const cancelText =
      this.translationService.translate("Swal.cancelButtonText") || "Cancel";

    return Swal.fire({
      title: title,
      text: text,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: retryText,
      cancelButtonText: cancelText,
      allowOutsideClick: false,
    });
  }
}
