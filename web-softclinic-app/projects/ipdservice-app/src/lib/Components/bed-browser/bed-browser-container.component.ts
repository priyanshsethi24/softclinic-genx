import { Component, Input, Output, EventEmitter, OnInit, ChangeDetectionStrategy, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonDropdownModel } from 'pck-general-components';
import { BedBrowserService } from './services/bed-browser.service';
import { IBedFilter, IBedSummary } from './models/bed-browser.model';
import { IBed } from './components/bed-card/bed-card.component';
import { BedFilterBarComponent } from './components/bed-filter-bar/bed-filter-bar.component';

export interface WardGroup {
  wardName: string;
  beds: any[];
  total: number;
  vacant: number;
  occupied: number;
  maintenance: number;
}

@Component({
  selector: 'ipd-bed-browser-container',
  templateUrl: './bed-browser-container.component.html',
  styleUrls: ['./bed-browser-container.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BedBrowserContainerComponent implements OnInit {

  @Input() mode: 'page' | 'dialog' = 'page';
  @Input() preSelectedHospitalId: string | null = null;
  @Output() bedSelected = new EventEmitter<IBed>();

  @ViewChild('filterBar') filterBar: BedFilterBarComponent;

  beds: any[] = [];
  groupedBeds: WardGroup[] = [];
  isGrouped = false;
  summary: IBedSummary = { total: 0, vacant: 0, occupied: 0, maintenance: 0 };
  loading = false;
  useVirtualScroll = false;

  skeletons = Array(12);

  private currentFilter: IBedFilter | null = null;
  private genderData: CommonDropdownModel[] = [];
  private bedStatusList: CommonDropdownModel[] = [];
  private genderEnumData: CommonDropdownModel[] = [];

  constructor(
    private router: Router,
    private bedBrowserService: BedBrowserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadEnums();
  }

  private async loadEnums(): Promise<void> {
    const [statuses, genderEnum, patientGender] = await Promise.all([
      this.bedBrowserService.getBedStatuses(),
      this.bedBrowserService.getGenderEnums(),
      this.bedBrowserService.getPatientGenderEnums()
    ]);
    this.bedStatusList = statuses || [];
    this.genderEnumData = genderEnum || [];
    this.genderData = patientGender || [];
  }

  onFilterChange(filter: IBedFilter): void {
    this.currentFilter = filter;
    if (filter.hospitalId) {
      this.loadBeds(filter);
    } else {
      this.beds = [];
      this.groupedBeds = [];
      this.isGrouped = false;
      this.summary = { total: 0, vacant: 0, occupied: 0, maintenance: 0 };
      this.cdr.markForCheck();
    }
  }

  onStatusFilter(status: string): void {
    if (!this.currentFilter?.hospitalId) return;
    const apiStatus = status === 'all' ? 'All' : status.toUpperCase();
    this.loadBeds({ ...this.currentFilter, status: apiStatus as any });
  }

  onBedSelect(bed: IBed): void {
    if (this.mode === 'dialog') {
      this.bedSelected.emit(bed);
      return;
    }
    this.router.navigate(['/ipdservice/directadmission/create'], {
      queryParams: {
        bedId: bed.id,
        wardId: this.currentFilter?.wardId,
        roomId: this.currentFilter?.roomId,
        hospitalId: this.currentFilter?.hospitalId,
        bedClassId: (bed as any).bedClassId
      }
    });
  }

  trackByBedId(_index: number, bed: any): string {
    return bed.id;
  }

  private async loadBeds(filter: IBedFilter): Promise<void> {
    this.loading = true;
    this.cdr.markForCheck();

    try {
      const roomDataAll = this.filterBar?.roomDataAll || [];
      const wardDataAll = this.filterBar?.wardDataAll || [];
      const facilityData = this.filterBar?.hospitalComponent?.dataSource || [];
      const result = await this.bedBrowserService.loadBedsByFacility(
        filter.hospitalId,
        filter.wardId,
        filter.roomId,
        roomDataAll,
        filter.status || 'All',
        this.genderData,
        this.bedStatusList,
        this.genderEnumData,
        facilityData,
        wardDataAll
      );

      let filteredBeds = result.beds;

      // Client-side status filter (OData returns all statuses)
      if (filter.status && filter.status !== 'All') {
        filteredBeds = filteredBeds.filter(b => {
          const s = b.bedMasterStatusModel?.bedStatus || b.bedStatus || '';
          return s.toUpperCase() === filter.status.toUpperCase();
        });
      }

      // Client-side bed class filter
      if (filter.bedClassId) {
        filteredBeds = filteredBeds.filter(b => b.bedClassId === filter.bedClassId);
      }

      // Client-side search filter
      if (filter.searchTerm) {
        const term = filter.searchTerm.toLowerCase();
        filteredBeds = filteredBeds.filter(b =>
          (b.displayName || b.name || '').toLowerCase().includes(term) ||
          (b.patientName || '').toLowerCase().includes(term)
        );
      }

      this.beds = filteredBeds;
      this.summary = result.summary;
      this.useVirtualScroll = this.beds.length > 200;

      // Group by ward when showing "All" wards
      if (!filter.wardId && this.beds.length > 0) {
        this.isGrouped = true;
        this.groupedBeds = this.groupBedsByWard(this.beds, roomDataAll, wardDataAll);
      } else {
        this.isGrouped = false;
        this.groupedBeds = [];
      }
    } catch {
      this.beds = [];
      this.groupedBeds = [];
      this.isGrouped = false;
      this.summary = { total: 0, vacant: 0, occupied: 0, maintenance: 0 };
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  private groupBedsByWard(beds: any[], roomDataAll: any[], wardDataAll: any[]): WardGroup[] {
    // Build roomId → wardName lookup from location hierarchy
    const roomToWard = new Map<string, string>();
    wardDataAll.forEach(ward => {
      roomDataAll
        .filter((r: any) => r.locationHierarchy?.locationChildId === ward.id)
        .forEach((r: any) => roomToWard.set(r.id, ward.displayName || ward.name));
    });

    const wardMap = new Map<string, any[]>();
    beds.forEach(bed => {
      const wardName = roomToWard.get(bed.locationId) || bed.wardName || 'Unknown Ward';
      bed.wardName = wardName;
      if (!wardMap.has(wardName)) wardMap.set(wardName, []);
      wardMap.get(wardName).push(bed);
    });

    return Array.from(wardMap.entries()).map(([wardName, wardBeds]) => {
      const vacant = wardBeds.filter(b =>
        (b.bedMasterStatusModel?.bedStatus || b.bedStatus || '').toUpperCase() === 'VACANT'
      ).length;
      const occupied = wardBeds.filter(b =>
        (b.bedMasterStatusModel?.bedStatus || b.bedStatus || '').toUpperCase() === 'OCCUPIED'
      ).length;
      return {
        wardName,
        beds: wardBeds,
        total: wardBeds.length,
        vacant,
        occupied,
        maintenance: wardBeds.length - vacant - occupied
      };
    }).sort((a, b) => a.wardName.localeCompare(b.wardName));
  }
}
