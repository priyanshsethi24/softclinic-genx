import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';

/** Fallback list when API is unavailable — includes common touchpoints used by Feedback Management. */
const DEFAULT_CATEGORY_MAP: NotificationChannelSettingCategory[] = [
  { category: 'Patient', subCategories: ['NewPatient'] },
  { category: 'Registration', subCategories: ['OnRegistration'] },
  { category: 'PostOPD', subCategories: ['PostVisit'] },
  { category: 'PostDischarge', subCategories: ['PostDischarge'] },
  { category: 'Doctor', subCategories: [] },
  { category: 'RefDoctor', subCategories: [] },
  { category: 'Other', subCategories: [] },
];

/**
 * Data for Trigger Event Category/Sub Category dropdowns.
 * This is NOT a new data source — it is the shape of one row from the same
 * notificationChannelSetting.json that the "Notification Channel Setting" page uses
 * (the table with Category, Sub Category, SMS, Email, WhatsApp, Web).
 */
export interface NotificationChannelSettingCategory {
  category: string;
  subCategories: string[];
}

/**
 * Loads Category and Sub Category options from the same place as the Notification Channel Setting page:
 * notificationChannelSetting.json via API TemplateSetting/getjsonmatadata.
 * So the Trigger Event dropdowns show the same list as in the Notification Channel Setting table.
 */
@Injectable({ providedIn: 'root' })
export class NotificationChannelSettingDataService {
  private readonly jsonUrl: string;

  constructor(
    @Inject(HttpClient) private http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService
  ) {
    const base = (environmentData as any).notificationserviceUrl || '';
    this.jsonUrl = `${base.replace(/\/$/, '')}/TemplateSetting/getjsonmatadata?jsonName=notificationChannelSetting.json`;
  }

  /**
   * Returns the same Category/Sub Category list as on the Notification Channel Setting page
   * (from notificationChannelSetting.json → NotificationChannelSetting array).
   * On API failure (e.g. 401), returns a default list so Category/Sub Category dropdowns always show options.
   */
  getCategorySubCategoryMap(): Promise<NotificationChannelSettingCategory[]> {
    const token = typeof localStorage !== 'undefined' ? localStorage.getItem('access_token') : null;
    const headers = new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
    const options = { responseType: 'text' as const, headers };

    return this.http.get(this.jsonUrl, options)
      .toPromise()
      .then((response: string) => {
        const data = JSON.parse(response || '{}');
        const items = data.NotificationChannelSetting || [];
        if (!items.length) return DEFAULT_CATEGORY_MAP;
        return items.map((element: any) => {
          const subCatObj = element.SubCategory && element.SubCategory[0] ? element.SubCategory[0] : {};
          const subCategories = Object.keys(subCatObj);
          return {
            category: element.Category || '',
            subCategories
          };
        });
      })
      .catch((err) => {
        if (err?.status === 401) {
          console.warn('Notification channel setting API returned 401. Using default category list.');
        }
        return DEFAULT_CATEGORY_MAP;
      });
  }
}
