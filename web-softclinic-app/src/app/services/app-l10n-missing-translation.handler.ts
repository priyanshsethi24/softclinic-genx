import { Injectable } from "@angular/core";
import { L10nMissingTranslationHandler } from "angular-l10n";

/** Mirrors legacy `missingValue: " "` from angular-l10n v8 config. */
@Injectable()
export class AppL10nMissingTranslationHandler extends L10nMissingTranslationHandler {
  handle(key: string): string {
    return " ";
  }
}
