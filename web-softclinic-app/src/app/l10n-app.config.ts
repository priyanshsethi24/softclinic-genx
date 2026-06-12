import { L10nConfig } from "angular-l10n";
import { LANGUAGES } from "pck-general-components";
import { environment } from "../environments/environment";

export const appL10nConfig: L10nConfig = {
  format: "language",
  providers: [
    {
      name: "locale",
      asset: {},
      options: { prefix: "./assets/locales/locale-" },
    },
  ],
  defaultLocale: { language: environment.defaultLanguage },
  schema: LANGUAGES.map((lang) => ({
    locale: { language: lang.code },
    dir: (lang.dir === "rtl" ? "rtl" : "ltr") as "ltr" | "rtl",
  })),
  keySeparator: ".",
  cache: true,
  fallback: false,
};
