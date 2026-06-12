import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { EnvironmentService } from 'pck-api';
import { LoginResponse } from '../Modal/User';

// Scaffolding for task #5589 (OAuth ClientSecret leak — umbrella) and child #5601 (BFF
// token endpoint). Today this service is a thin pass-through to /user/api/token; when the
// BFF lands and `window.appdata.useBffTokenEndpoint` flips to "true", call sites switch by
// calling exchange() in place of LoginauthService.loginForm() — no other change required.
//
// Default behavior (flag off / unset): identical to today's direct POST. Call sites build
// their own FormData (preserving exact field names like "Username" vs "username" and the
// presence of refresh_token / ipaddress) and hand it in unchanged.
@Injectable({ providedIn: 'root' })
export class TokenExchangeService {
  private readonly legacyEndpoint: string;

  constructor(
    private http: HttpClient,
    env: EnvironmentService,
  ) {
    this.legacyEndpoint = env.UserServiceUrl + '/token';
  }

  // True when the deploy has opted into the BFF flow. Read from window.appdata directly
  // (not via EnvironmentService.getValue) because pck-api logs an error for falsy values.
  get bffEnabled(): boolean {
    const data = (window as { appdata?: { useBffTokenEndpoint?: unknown } }).appdata;
    return String(data?.useBffTokenEndpoint).toLowerCase() === 'true';
  }

  private get bffEndpoint(): string {
    const data = (window as { appdata?: { bffTokenEndpoint?: unknown } }).appdata;
    return (data?.bffTokenEndpoint || '').toString();
  }

  // Posts a token exchange. When bffEnabled, strips client_id/client_secret (the BFF injects
  // those server-side from the secret store, child task #5600) and posts to bffTokenEndpoint
  // instead of /user/api/token. When disabled, posts the FormData verbatim — byte-equivalent
  // to a direct LoginauthService.loginForm() call.
  exchange(formData: FormData): Observable<LoginResponse> {
    if (this.bffEnabled) {
      const endpoint = this.bffEndpoint;
      if (!endpoint) {
        return throwError(() => new Error(
          'TokenExchange: useBffTokenEndpoint=true but bffTokenEndpoint is empty (see task #5601).',
        ));
      }
      formData.delete('client_id');
      formData.delete('client_secret');
      return this.http.post<LoginResponse>(endpoint, formData).pipe(
        retry(0),
        catchError(this.handleError),
      );
    }
    return this.http.post<LoginResponse>(this.legacyEndpoint, formData).pipe(
      retry(0),
      catchError(this.handleError),
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    return throwError(() => 'Token exchange failed; please try again later.');
  }
}
