import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { L10nProvider, L10nTranslationLoader } from "angular-l10n";
import { Observable, throwError } from "rxjs";
import { catchError } from "rxjs/operators";

@Injectable()
export class AppL10nTranslationLoader extends L10nTranslationLoader {
  constructor(private http: HttpClient) {
    super();
  }

  get(
    language: string,
    provider: L10nProvider,
  ): Observable<{ [key: string]: any }> {
    const prefix =
      (provider.options && provider.options.prefix) ||
      "./assets/locales/locale-";
    const url = `${prefix}${language}.json`;
    return this.http.get<{ [key: string]: any }>(url).pipe(
      catchError((err) => {
        console.warn(`L10n: failed to load ${url}`, err);
        return throwError(() => err);
      }),
    );
  }
}
