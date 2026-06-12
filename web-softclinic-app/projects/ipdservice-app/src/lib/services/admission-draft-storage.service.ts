import { Injectable } from "@angular/core";
import { FormGroup } from "@angular/forms";

const STORAGE_KEY = "ipd-direct-admission-draft-v1";

export interface AdmissionDraftPayload {
  item: any;
  formValue: any;
}

@Injectable({ providedIn: "root" })
export class AdmissionDraftStorageService {
  save(item: any, formGroup: FormGroup): void {
    try {
      const itemPlain = JSON.parse(JSON.stringify(item, this.serializeReplacer));
      const formValue = formGroup.getRawValue();
      const payload: AdmissionDraftPayload = { item: itemPlain, formValue };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error("AdmissionDraftStorageService.save failed", e);
    }
  }

  consumeDraft(): AdmissionDraftPayload | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      sessionStorage.removeItem(STORAGE_KEY);
      return JSON.parse(raw) as AdmissionDraftPayload;
    } catch (e) {
      console.error("AdmissionDraftStorageService.consumeDraft failed", e);
      return null;
    }
  }

  clearDraft(): void {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }

  private serializeReplacer(key: string, value: any): any {
    if (value != null && typeof value === "object") {
      if ("changingThisBreaksApplicationSecurity" in value) {
        return undefined;
      }
    }
    return value;
  }
}
