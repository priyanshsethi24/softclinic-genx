import {
  Component, Output, EventEmitter, OnInit, OnDestroy, ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { CommonDropdownModel, CommonMethod, MatSelectComponent } from 'pck-general-components';
import { BedBrowserService } from '../../services/bed-browser.service';
import { IBedFilter, DEFAULT_BED_FILTER, BedStatusType } from '../../models/bed-browser.model';

@Component({
  selector: 'ipd-bed-filter-bar',
  templateUrl: './bed-filter-bar.component.html',
  styleUrls: ['./bed-filter-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BedFilterBarComponent implements OnInit, OnDestroy {

  @Output() filterChange = new EventEmitter<IBedFilter>();

  @ViewChild('hospital') hospitalComponent: MatSelectComponent;

  formGroup: FormGroup;
  filter: IBedFilter = { ...DEFAULT_BED_FILTER };

  wardDataAll: any[] = [];
  roomDataAll: any[] = [];
  wardData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  bedClassData: CommonDropdownModel[] = [];
  statusOptions: CommonDropdownModel[] = [
    { id: 'All', name: 'All', displayName: 'All' } as any,
    { id: 'VACANT', name: 'Vacant', displayName: 'Vacant' } as any,
    { id: 'OCCUPIED', name: 'Occupied', displayName: 'Occupied' } as any,
    { id: 'MAINTENANCE', name: 'Maintenance', displayName: 'Maintenance' } as any
  ];

  private destroy$ = new Subject<void>();
  private searchControl = new FormControl('');

  constructor(
    private bedBrowserService: BedBrowserService,
    private commonmethod: CommonMethod
  ) {}

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      facilityId: new FormControl(null),
      wardId: new FormControl(null),
      roomId: new FormControl(null),
      bedClassId: new FormControl(null),
      status: new FormControl('All'),
      searchTerm: this.searchControl
    });

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      takeUntil(this.destroy$)
    ).subscribe(term => {
      this.filter.searchTerm = term || '';
      this.emitFilter();
    });

    this.loadInitialData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private async loadInitialData(): Promise<void> {
    const userId = this.commonmethod.getTokenValue('UserId');

    const [hospitals, prefs, rooms, wards, bedClasses] = await Promise.all([
      this.bedBrowserService.getHospitals(),
      this.bedBrowserService.getUserPreferences(userId),
      this.bedBrowserService.getRooms(),
      this.bedBrowserService.getWards(),
      this.bedBrowserService.getBedClasses()
    ]);

    this.hospitalComponent.setDataSource(hospitals.value);
    this.wardDataAll = wards.value || [];
    this.roomDataAll = rooms.value || [];
    this.bedClassData = bedClasses?.value || bedClasses || [];

    // Pre-select hospital from user preferences or if only one exists
    if (hospitals.value?.length === 1) {
      this.onHospitalChange(hospitals.value[0].id);
    } else if (prefs?.facilityId) {
      this.onHospitalChange(prefs.facilityId);
    }
  }

  onHospitalChange(event: string): void {
    this.filter.hospitalId = event;
    this.filter.wardId = null;
    this.filter.roomId = null;

    const facility = this.hospitalComponent?.dataSource?.find((x: any) => x.id === event);
    if (facility) {
      const wards = this.wardDataAll.filter(
        (w: any) => w.locationHierarchy?.locationChildId === facility.locationId
      );
      this.wardData = [{ id: null, name: 'All', displayName: 'All' } as any, ...wards];
      this.roomData = [{ id: null, name: 'All', displayName: 'All' } as any];
    } else {
      this.wardData = [];
      this.roomData = [];
    }
    // Emit immediately so beds load for "All wards, All rooms"
    this.emitFilter();
  }

  onWardChange(event: string): void {
    this.filter.wardId = event || null;
    this.filter.roomId = null;

    if (event) {
      const rooms = this.roomDataAll.filter(
        (r: any) => r.locationHierarchy?.locationChildId === event
      );
      this.roomData = [{ id: null, name: 'All', displayName: 'All' } as any, ...rooms];
    } else {
      this.roomData = [{ id: null, name: 'All', displayName: 'All' } as any];
    }
    // Emit immediately so beds reload for the selected ward
    this.emitFilter();
  }

  onRoomChange(event: string): void {
    this.filter.roomId = event || null;
    // Emit immediately so beds reload for the selected room
    this.emitFilter();
  }

  onBedClassChange(event: string): void {
    this.filter.bedClassId = event;
    this.emitFilter();
  }

  onStatusChange(event: string): void {
    this.filter.status = (event as BedStatusType | 'All') || 'All';
    this.emitFilter();
  }

  onSearch(): void {
    this.emitFilter();
  }

  private emitFilter(): void {
    this.filterChange.emit({ ...this.filter });
  }
}
