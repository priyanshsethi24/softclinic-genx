import { Component, OnInit } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonMethod } from 'pck-general-components';
import { MetabaseDashboardService } from '../../services/metabase-dashboard.service';

interface ModuleCard {
  key: string;
  title: string;
  icon: string;
  color: string;
  description: string;
  dashboardId: number;
  source: string;
}

interface FacilityCard {
  id: string;
  name: string;
}

@Component({
  selector: 'app-overall-dashboard',
  templateUrl: './overall-dashboard.component.html',
  styleUrls: ['./overall-dashboard.component.scss'],
})
export class OverallDashboardComponent implements OnInit {
  activeSection: string = '360-analysis';
  overallEmbedUrl: SafeResourceUrl | null = null;
  moduleEmbedUrl: SafeResourceUrl | null = null;
  selectedModule: ModuleCard | null = null;
  loading = false;

  facilities: FacilityCard[] = [];
  selectedFacilityIds: Set<string> = new Set();

  sections: { key: string; title: string; icon: string }[] = [
    { key: '360-analysis', title: '360° Analysis', icon: 'donut_large' },
    { key: 'modules', title: 'Module Dashboards', icon: 'dashboard' },
  ];

  modules: ModuleCard[] = [
    { key: 'hrservice', title: 'Human Resource Service', icon: 'groups', color: '#8bc34a', description: 'Employee management & HR operations', dashboardId: 7, source: 'primary' },
    { key: 'inventoryservice', title: 'Inventory Service', icon: 'inventory_2', color: '#cddc39', description: 'Stock & inventory management', dashboardId: 11, source: 'primary' },
    { key: 'laboratory', title: 'Laboratory', icon: 'science', color: '#e91e63', description: 'Lab tests & diagnostics', dashboardId: 10, source: 'primary' },
    { key: 'patientservice', title: 'Patient Service', icon: 'personal_injury', color: '#2196f3', description: 'Patient records & management', dashboardId: 15, source: 'primary' },
    { key: 'maintenanceservice', title: 'Complaint Management Service', icon: 'build', color: '#607d8b', description: 'Maintenance & upkeep management', dashboardId: 12, source: 'primary' },
    { key: 'appointmentservice', title: 'Appointment Service', icon: 'event', color: '#ff5722', description: 'Appointment scheduling & management', dashboardId: 21, source: 'primary' },
    { key: 'pharmacy', title: 'Pharmacy', icon: 'local_pharmacy', color: '#4caf50', description: 'Pharmacy & prescriptions', dashboardId: 19, source: 'primary' },
    { key: 'assetsmanagement', title: 'Assets Management', icon: 'business_center', color: '#009688', description: 'Asset tracking & management', dashboardId: 20, source: 'primary' },
    { key: 'ipdservice', title: 'IPD Service', icon: 'local_hospital', color: '#f44336', description: 'In-patient department services', dashboardId: 18, source: 'primary' },
  ];

  constructor(
    private metabaseService: MetabaseDashboardService,
    private sanitizer: DomSanitizer,
    private commonMethod: CommonMethod
  ) { }

  ngOnInit() {
    const facilityIds = this.commonMethod.getTokenValue('FacilityIds');
    if (facilityIds) {
      const ids = facilityIds.split(',').filter((id) => id.trim()).map((id) => id.trim());
      this.facilities = ids.map((id) => ({ id, name: 'Unknown' }));
      // Select all by default
      ids.forEach((id) => this.selectedFacilityIds.add(id));

      this.metabaseService.getFacilities().subscribe({
        next: (allFacilities) => {
          const facilityMap = new Map(allFacilities.map(f => [f.id.toLowerCase(), f.name]));
          this.facilities = ids.map((id) => ({
            id,
            name: facilityMap.get(id.toLowerCase()) || 'Unknown'
          }));
        },
        error: () => { }
      });
    }
    this.loadOverallDashboard();
  }

  get allSelected(): boolean {
    return this.facilities.length > 0 && this.selectedFacilityIds.size === this.facilities.length;
  }

  isFacilitySelected(id: string): boolean {
    return this.selectedFacilityIds.has(id);
  }

  toggleAllFacilities() {
    if (this.allSelected) {
      this.selectedFacilityIds.clear();
    } else {
      this.facilities.forEach((f) => this.selectedFacilityIds.add(f.id));
    }
    this.onFacilitySelectionChange();
  }

  toggleFacility(id: string) {
    if (this.selectedFacilityIds.has(id)) {
      this.selectedFacilityIds.delete(id);
    } else {
      this.selectedFacilityIds.add(id);
    }
    this.onFacilitySelectionChange();
  }

  private onFacilitySelectionChange() {
    if (this.selectedFacilityIds.size === 0) return;
    if (this.activeSection === '360-analysis') {
      this.loadOverallDashboard();
    } else if (this.selectedModule) {
      this.loadModuleDashboard(this.selectedModule.dashboardId);
    }
  }

  setActiveSection(key: string) {
    this.activeSection = key;
    this.selectedModule = null;
    this.moduleEmbedUrl = null;
    if (key === '360-analysis') {
      this.loadOverallDashboard();
    }
  }

  selectModule(mod: ModuleCard) {
    this.selectedModule = mod;
    this.loadModuleDashboard(mod.dashboardId);
  }

  backToModules() {
    this.selectedModule = null;
    this.moduleEmbedUrl = null;
  }

  private getSelectedFacilityCsv(): string {
    return Array.from(this.selectedFacilityIds).join(',');
  }

  private loadOverallDashboard() {
    const tenantId = this.commonMethod.getTokenValue('TenantId');
    if (!tenantId || this.selectedFacilityIds.size === 0) return;

    this.loading = true;
    this.overallEmbedUrl = null;
    this.metabaseService.getDashboardEmbedUrl(tenantId, 17, this.getSelectedFacilityCsv(), 'primary').subscribe({
      next: (url) => {
        this.overallEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  private loadModuleDashboard(dashboardId: number) {
    const tenantId = this.commonMethod.getTokenValue('TenantId');
    if (!tenantId || this.selectedFacilityIds.size === 0) return;

    this.loading = true;
    this.moduleEmbedUrl = null;
    this.metabaseService.getDashboardEmbedUrl(tenantId, dashboardId, this.getSelectedFacilityCsv(), this.selectedModule?.source || 'primary').subscribe({
      next: (url) => {
        this.moduleEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
