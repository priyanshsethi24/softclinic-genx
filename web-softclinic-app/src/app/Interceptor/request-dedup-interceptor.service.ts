import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { finalize, shareReplay, tap } from 'rxjs/operators';

interface CacheEntry {
  expiry: number;
  response: HttpResponse<any>;
}

@Injectable()
export class RequestDedupInterceptor implements HttpInterceptor {
  private static readonly DEFAULT_TTL_MS = 2000;
  private static readonly MASTER_TTL_MS = 5 * 60 * 1000;
  private static readonly MAX_CACHE_SIZE = 200;
  private static readonly OPT_OUT_HEADER = 'X-Skip-Dedup';
  private static readonly OPT_IN_HEADER = 'X-Enable-Dedup';
  private static readonly TTL_HEADER = 'X-Cache-TTL';

  private static readonly MASTER_DATA_PATTERNS = [
    'cities',
    'countries',
    'employeemasters',
    'userpreferences',
    'getdoctorname',
    'users/getallemployeedata',
  ];

  private static readonly REALTIME_PATTERNS = [
    'appointmentdetail/getappointmentslist',
  ];

  private readonly inflight = new Map<string, Observable<HttpEvent<any>>>();
  private readonly cache = new Map<string, CacheEntry>();

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (req.headers.has(RequestDedupInterceptor.OPT_OUT_HEADER)) {
      const cleaned = req.clone({ headers: req.headers.delete(RequestDedupInterceptor.OPT_OUT_HEADER) });
      return next.handle(cleaned);
    }

    const isGet = req.method === 'GET';
    const optedIn = req.headers.has(RequestDedupInterceptor.OPT_IN_HEADER);
    if (!isGet && !optedIn) {
      return next.handle(req);
    }

    const ttl = this.resolveTtl(req);

    let forwarded = req;
    if (optedIn) forwarded = forwarded.clone({ headers: forwarded.headers.delete(RequestDedupInterceptor.OPT_IN_HEADER) });
    if (forwarded.headers.has(RequestDedupInterceptor.TTL_HEADER)) {
      forwarded = forwarded.clone({ headers: forwarded.headers.delete(RequestDedupInterceptor.TTL_HEADER) });
    }

    const key = this.buildKey(forwarded);

    if (ttl > 0) {
      const cached = this.cache.get(key);
      if (cached) {
        if (cached.expiry > Date.now()) {
          return of(cached.response.clone());
        }
        this.cache.delete(key);
      }
    }

    const existing = this.inflight.get(key);
    if (existing) {
      return existing;
    }

    const request$ = next.handle(forwarded).pipe(
      tap(event => {
        if (ttl > 0 && event instanceof HttpResponse) {
          this.addToCache(key, event, ttl);
        }
      }),
      finalize(() => {
        this.inflight.delete(key);
      }),
      shareReplay(1)
    );

    this.inflight.set(key, request$);
    return request$;
  }

  private resolveTtl(req: HttpRequest<any>): number {
    const override = req.headers.get(RequestDedupInterceptor.TTL_HEADER);
    if (override !== null && override !== undefined) {
      const parsed = parseInt(override, 10);
      if (!isNaN(parsed) && parsed >= 0) return parsed;
    }
    const url = (req.url || '').toLowerCase();
    for (const p of RequestDedupInterceptor.REALTIME_PATTERNS) {
      if (url.indexOf(p) !== -1) return 0;
    }
    for (const p of RequestDedupInterceptor.MASTER_DATA_PATTERNS) {
      if (url.indexOf(p) !== -1) return RequestDedupInterceptor.MASTER_TTL_MS;
    }
    return RequestDedupInterceptor.DEFAULT_TTL_MS;
  }

  private buildKey(req: HttpRequest<any>): string {
    const bodyHash = req.body ? this.hash(this.stringifyBody(req.body)) : 0;
    return `${req.method}|${req.urlWithParams}|${bodyHash}`;
  }

  private stringifyBody(body: any): string {
    try {
      return typeof body === 'string' ? body : JSON.stringify(body);
    } catch {
      return '';
    }
  }

  private hash(input: string): number {
    let h = 5381;
    for (let i = 0; i < input.length; i++) {
      h = ((h << 5) + h) ^ input.charCodeAt(i);
    }
    return h >>> 0;
  }

  private addToCache(key: string, response: HttpResponse<any>, ttl: number): void {
    if (this.cache.size >= RequestDedupInterceptor.MAX_CACHE_SIZE) {
      const oldest = this.cache.keys().next().value;
      if (oldest !== undefined) {
        this.cache.delete(oldest);
      }
    }
    this.cache.set(key, {
      expiry: Date.now() + ttl,
      response: response.clone(),
    });
  }
}
