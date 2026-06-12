import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';
import { OverallDashboardRestService } from './base/overall-dashboard-rest-service';

@Injectable()
export class MetabaseDashboardService extends OverallDashboardRestService {
  private baseApiUrl: string;

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    public translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
    this.baseApiUrl = this.environmentData.overallDashboardServiceUrl || 'http://localhost:5033/api';
  }

  getDashboardEmbedUrl(tenantId: string, dashboardId: number = 8, facilityIds?: string, source: string = 'primary'): Observable<string> {
    let url = `${this.baseApiUrl}/Metabase/dashboard-url?tenantId=${tenantId}&dashboardId=${dashboardId}&source=${source}`;
    if (facilityIds) {
      url += `&facilityIds=${facilityIds}`;
    }
    return from(this.get<{ url: string }>(url)).pipe(
      map((res) => {
        // Fix double-slash issue from backend (e.g. "https://host//embed/..." → "https://host/embed/...")
        let embedUrl = res.url;
        if (embedUrl) {
          embedUrl = embedUrl.replace(/(https?:\/\/[^/]+)\/\/+/g, '$1/');
        }
        return embedUrl;
      })
    );
  }

  getFacilities(): Observable<{ id: string; name: string }[]> {
    return from(this.get<{ id: string; name: string }[]>(`${this.baseApiUrl}/Facility`));
  }
}
