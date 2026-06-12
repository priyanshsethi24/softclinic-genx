import { Injectable } from "@angular/core";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";

/** Empty UUID used by some endpoints as a "no value" sentinel. */
export const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

/**
 * Logical fields stored in `userpreferences` that screens consume as defaults.
 * Map to translation keys `UserPreferences.Field.{name}` for the toast copy.
 */
export type UserPreferenceField =
  | "ward"
  | "department"
  | "facility"
  | "store"
  | "doctor"
  | "clinic"
  | "role";

/**
 * Validates a saved user-preference id against the dataset that will populate
 * the dropdown receiving it. When the saved id is missing, empty, or absent
 * from the live list (deleted master row, facility-scoped mismatch, or — like
 * Bug #5620 — a cross-table type mismatch where `departmentId` was being fed
 * to a Ward dropdown), the saved value is rejected and the user gets a single
 * toast asking them to update their User Preferences.
 *
 * Use BEFORE assigning a userprefs field into a form control:
 *
 *     if (this.userPrefValidation.isValid("ward", saved, this.wardData)) {
 *       this.itemSearch.wardId = saved;
 *     }
 *
 * Toasts are de-duplicated per (field, value) for the lifetime of the service
 * so navigating between screens with the same stale value doesn't spam.
 */
@Injectable({ providedIn: "root" })
export class UserPreferenceValidationService {
  private readonly warned = new Set<string>();

  constructor(
    private readonly formValidationService: FormValidationService,
    private readonly translationService: ResourceTranslationService,
  ) {}

  /**
   * Returns true when `savedId` is a usable default (present in `list`).
   * Returns false (and surfaces a one-time warning toast) otherwise.
   */
  isValid<T extends { id: string }>(
    field: UserPreferenceField,
    savedId: string | null | undefined,
    list: ReadonlyArray<T> | null | undefined,
  ): boolean {
    if (!savedId || savedId === EMPTY_GUID) return false;
    if (!list || list.length === 0) return false;
    if (list.some((item) => item.id === savedId)) return true;
    this.warnOnce(field, savedId);
    return false;
  }

  /** Reset memoized warnings (e.g. on logout or after the user updates prefs). */
  reset(): void {
    this.warned.clear();
  }

  private warnOnce(field: UserPreferenceField, savedId: string): void {
    const key = `${field}|${savedId}`;
    if (this.warned.has(key)) return;
    this.warned.add(key);

    const fieldLabel = this.translationService.translate(
      `UserPreferences.Field.${field}`,
    );
    const template = this.translationService.translate(
      "UserPreferences.StaleDefault",
    );
    const message = template.replace("{field}", fieldLabel);
    this.formValidationService.showToast(message, "warning");
  }
}
