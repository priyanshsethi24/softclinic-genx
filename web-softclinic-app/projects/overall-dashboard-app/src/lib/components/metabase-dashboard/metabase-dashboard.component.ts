import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonMethod } from 'pck-general-components';
import { MetabaseDashboardService } from '../../services/metabase-dashboard.service';

@Component({
  selector: 'app-metabase-dashboard',
  templateUrl: './metabase-dashboard.component.html',
  styleUrls: ['./metabase-dashboard.component.scss'],
})
export class MetabaseDashboardComponent implements OnInit {
  dashboardUrl: SafeResourceUrl | null = null;
  loading = true;
  error = '';
  dashboardTitle = '';

  private dashboardNames: Record<string, string> = {
    'primary_4': 'Candidate Service',
    'primary_7': 'Insurance Service',
    'primary_8': 'Inventory Service',
    'primary_10': 'Laboratory',
    'primary_11': 'Patient Service',
    'primary_12': 'Maintenance Service',
    'secondary_34': 'Appointment Service',
    'secondary_5': 'Pharmacy',
    'secondary_66': 'Assets Management',
    'secondary_10': 'Hospital 360° Analysis',
    'secondary_12': 'IPD Service',
  };

  constructor(
    private route: ActivatedRoute,
    private metabaseService: MetabaseDashboardService,
    private sanitizer: DomSanitizer,
    private commonMethod: CommonMethod
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = +params['dashboardId'];
      const source = this.route.snapshot.queryParams['source'] || 'primary';
      this.dashboardTitle = this.dashboardNames[`${source}_${id}`] || `Dashboard ${id}`;
      this.loadDashboard(id, source);
    });
  }

  private loadDashboard(dashboardId: number, source: string): void {
    const tenantId = this.commonMethod.getTokenValue('TenantId');
    const facilityIds = this.commonMethod.getTokenValue('FacilityIds');
    if (!tenantId) {
      this.error = 'TenantId not found';
      this.loading = false;
      return;
    }

    this.loading = true;
    this.error = '';
    this.dashboardUrl = null;

    this.metabaseService.getDashboardEmbedUrl(tenantId, dashboardId, facilityIds, source).subscribe({
      next: (url) => {
        this.dashboardUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load dashboard';
        this.loading = false;
      },
    });
  }
}
