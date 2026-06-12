import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { CommonDropdownModel, CommonMethod } from 'pck-general-components';
import { DomSanitizer } from '@angular/platform-browser';
import { SharedService } from '../../../services/SharedService';
import { BedmasterService } from '../../../services/bedmaster-service';
import { DirectAdmissionService } from '../../../services/directadmission-service';
import { IBedFilter, IBedSummary, BedStatusType } from '../models/bed-browser.model';

@Injectable()
export class BedBrowserService {

  loading$ = new BehaviorSubject<boolean>(false);
  private doctorMap: Map<string, string> = new Map();

  constructor(
    private sharedService: SharedService,
    private bedmasterService: BedmasterService,
    private directAdmissionService: DirectAdmissionService,
    private sanitizer: DomSanitizer,
    private commonmethod: CommonMethod
  ) {}

  // ── Dropdown data (same endpoints as existing BedBrowserComponent) ──

  getHospitals(): Promise<any> {
    return this.sharedService.getfacilitylist('', 'id,name,displayName,locationId');
  }

  getUserPreferences(userId: string): Promise<any> {
    return this.sharedService.getuserpreferences(userId);
  }

  getWards(): Promise<any> {
    return this.sharedService.getLocationListExpan(
      "locationtypeId  eq 'WARD' and status eq 'ACTIVE'", 'id,name,displayName', false, 'locationHierarchy'
    );
  }

  getRooms(): Promise<any> {
    return this.sharedService.getLocationListExpan(
      "locationtypeId  eq 'ROOM' and status eq 'ACTIVE'", 'id,name,displayName', false, 'locationHierarchy'
    );
  }

  getBedStatuses(): Promise<CommonDropdownModel[]> {
    return this.bedmasterService.fetch_Enum('BedStatus');
  }

  getBedClasses(filter?: string): Promise<any> {
    return this.sharedService.geBedClassListOData(filter || '', '');
  }

  getGenderEnums(): Promise<any> {
    return this.sharedService.fetch_Enum_From_CPOEService('AppointmentGender');
  }

  getPatientGenderEnums(): Promise<any> {
    return this.sharedService.fetch_Enum_From_PatientService('Gender');
  }

  // ── Doctor lookup (cached, one call per dialog open) ──

  async loadDoctorMap(): Promise<void> {
    if (this.doctorMap.size > 0) return;
    const doctors: any[] = await this.sharedService.geConsultingDoctorList();
    (doctors || []).forEach(d => this.doctorMap.set(d.id, d.displayName || d.name));
  }

  getDoctorName(id: string): string {
    return id ? (this.doctorMap.get(id) || '') : '';
  }

  // ── Main bed data (same endpoint: GET /BedsList/getBedList?roomid=...&bedStatus=...) ──

  getBeds(roomId: string, status: string): Promise<any> {
    return this.sharedService.getBedFilterList(roomId, status);
  }

  // ── Fetch beds by resolving room IDs from the location hierarchy ──
  // Uses the same OData pattern as admission-information: locationId in (...)

  getBedsByRoomIds(roomIds: string[]): Promise<any> {
    if (!roomIds || roomIds.length === 0) {
      return Promise.resolve({ value: [] });
    }
    const filter = 'locationId in (' + roomIds.join(',') + ')';
    return this.sharedService.fetchOdataExpand(filter, '', true, 'bedMasterStatusModel');
  }

  // ── Enrichment: admission + patient data for occupied beds ──

  getAdmissionsForBeds(bedIds: string[]): Promise<any> {
    return this.directAdmissionService.fetchOdata(
      "admissionStatus eq 'ADMITTED' and bedId in (" + bedIds + ')', '*'
    );
  }

  getPatientsByIds(patientIds: string[]): Promise<any> {
    return this.sharedService.getAllPatientListDistinct(patientIds);
  }

  // ── Full load: fetch beds + enrich with admission/patient data ──



  /**
   * Load beds by facility/ward/room using the correct API strategy:
   * - Room selected → GET /BedsList/getBedList?roomid={guid} (proven working endpoint)
   * - Ward selected (no room) → resolve room IDs client-side → OData locationId in (...)
   * - Hospital only → resolve ALL room IDs under all wards → OData locationId in (...)
   *
   * roomDataAll and wardDataAll are the pre-loaded location arrays from the filter bar.
   */
  async loadBedsByFacility(facilityId: string, wardId: string | null, roomId: string | null, roomDataAll: any[], status: string, genderData: CommonDropdownModel[], bedStatusList: CommonDropdownModel[], genderEnumData: CommonDropdownModel[], facilityData?: any[], wardDataAll?: any[]): Promise<{ beds: any[], summary: IBedSummary }> {
    return this._enrichBeds(facilityId, roomId, status, genderData, bedStatusList, genderEnumData, wardId, roomDataAll, facilityData, wardDataAll);
  }

  private async _enrichBeds(facilityId: string | null, roomId: string | null, status: string, genderData: CommonDropdownModel[], bedStatusList: CommonDropdownModel[], genderEnumData: CommonDropdownModel[], wardId?: string | null, roomDataAll?: any[], facilityData?: any[], wardDataAll?: any[]): Promise<{ beds: any[], summary: IBedSummary }> {
    this.loading$.next(true);
    try {
      let bedsList: any[] = [];
      let summary: IBedSummary;

      // SCENARIO 1: Specific room selected → use the proven getBedFilterList endpoint
      if (roomId) {
        const response = await this.getBeds(roomId, status === 'All' ? 'All' : status);
        summary = {
          total: response.allBed || 0,
          vacant: response.vacantBed || 0,
          occupied: response.occupiedBed || 0,
          maintenance: 0
        };
        bedsList = response.bedsList || [];

      // SCENARIO 2: Ward selected, no room → get all room IDs under that ward, then OData
      } else if (wardId && roomDataAll) {
        const wardRoomIds = roomDataAll
          .filter((r: any) => r.locationHierarchy?.locationChildId === wardId)
          .map((r: any) => r.id);
        if (wardRoomIds.length > 0) {
          const response = await this.getBedsByRoomIds(wardRoomIds);
          bedsList = response.value || [];
        }
        summary = this.calculateSummary(bedsList);

      // SCENARIO 3: Hospital only → get all wards for hospital → all rooms → OData
      } else if (facilityId && facilityData && wardDataAll && roomDataAll) {
        const facility = facilityData.find((f: any) => f.id === facilityId);
        if (facility) {
          const hospitalWards = wardDataAll.filter(
            (w: any) => w.locationHierarchy?.locationChildId === facility.locationId
          );
          const allRoomIds: string[] = [];
          hospitalWards.forEach(ward => {
            roomDataAll
              .filter((r: any) => r.locationHierarchy?.locationChildId === ward.id)
              .forEach((r: any) => allRoomIds.push(r.id));
          });
          if (allRoomIds.length > 0) {
            const response = await this.getBedsByRoomIds(allRoomIds);
            bedsList = response.value || [];
          }
        }
        summary = this.calculateSummary(bedsList);

      } else {
        return { beds: [], summary: { total: 0, vacant: 0, occupied: 0, maintenance: 0 } };
      }

      if (bedsList.length === 0) {
        return { beds: [], summary: summary || { total: 0, vacant: 0, occupied: 0, maintenance: 0 } };
      }

      const bedIds = bedsList.map(b => b.id);
      const admissionResponse = await this.getAdmissionsForBeds(bedIds);
      const admissions: any[] = admissionResponse.value || [];
      const patientIds = admissions.map(a => a.patientId);

      const [patients, _] = await Promise.all([
        patientIds.length > 0 ? this.getPatientsByIds(patientIds) : Promise.resolve([]),
        this.loadDoctorMap()
      ]);

      const beds = bedsList.map(bed => {
        const admission = admissions.find(a => a.bedId === bed.id);
        if (admission) {
          const patient = patients.find(p => p.id === admission.patientId);
          bed.patientName = patient?.displayName || '';
          bed.gender = patient?.gender || '';
          bed.crnumber = patient?.code || '';
          bed.dob = patient?.dob || '';
          bed.admissionId = admission.id;
          bed.admissionNo = admission.code;
          bed.consultantId = admission.admittingConsultantId;
          bed.doctorTreatingId = admission.doctorId;
          bed.admissionData = admission.admissionDate;
          bed.doctorName = this.getDoctorName(admission.doctorId) || this.getDoctorName(admission.admittingConsultantId);

          const patGender = genderData.find(g => g.id === bed.gender);
          bed.patientage = this.commonmethod.CalculateAgeGender(bed.dob, patGender?.displayName || '');

          if (patient?.patientPhotographDetail?.imagePath) {
            bed.imgPath = this.sanitizer.bypassSecurityTrustUrl(patient.patientPhotographDetail.imagePath);
          } else {
            bed.imgPath = '';
          }
        } else {
          bed.patientName = '';
          bed.admissionId = '';
        }

        const statusInfo = bedStatusList.find(s => s.id === bed.bedMasterStatusModel?.bedStatus);
        bed.bedStatus = statusInfo?.displayName || bed.bedMasterStatusModel?.bedStatus || '';

        const genderInfo = genderEnumData.find(g => g.id === bed.bedGender);
        if (genderInfo) {
          bed.bedGender = genderInfo.displayName;
        }

        if (!bed.imgPath || bed.imgPath === '') {
          if (bed.bedStatus === 'Vacant' || bed.bedMasterStatusModel?.bedStatus === 'VACANT') {
            bed.imgPath = 'assets/images/avatars/vacant-bed.png';
          } else if (bed.bedGender === 'Male') {
            bed.imgPath = 'assets/images/avatars/man-shape.png';
          } else {
            bed.imgPath = 'assets/images/avatars/female-shape.png';
          }
        }

        return bed;
      });

      return { beds, summary };
    } finally {
      this.loading$.next(false);
    }
  }

  // ── Client-side summary calculation from any bed array ──

  calculateSummary(beds: any[]): IBedSummary {
    let vacant = 0, occupied = 0, maintenance = 0;
    (beds || []).forEach(bed => {
      const status = bed.bedMasterStatusModel?.bedStatus || bed.bedStatus || '';
      if (status === 'VACANT' || status === 'Vacant') vacant++;
      else if (status === 'OCCUPIED' || status === 'Occupied') occupied++;
      else maintenance++;
    });
    return { total: beds?.length || 0, vacant, occupied, maintenance };
  }
}
