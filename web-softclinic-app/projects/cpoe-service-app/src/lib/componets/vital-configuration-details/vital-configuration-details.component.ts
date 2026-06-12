import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonMethod, Filter } from 'pck-general-components';
import { VitalMasterModel } from '../../models/vital-master-model';
import { VitalConfigurationDTO, VitalConfigurationDetailDTO } from '../../models/vital-configuration-model';
import { VitalConfigurationService } from '../../services/vital-configuration-service';
import { VitalColumn } from '../vital-detail-data/vital-detail-data.component';
import { VitalConfigurationComponent } from '../vital-configuration/vital-configuration.component';

@Component({
  selector: 'cpoe-vital-configuration-details',
  templateUrl: './vital-configuration-details.component.html',
  styleUrls: ['./vital-configuration-details.component.css']
})
export class VitalConfigurationDetailsComponent implements OnInit {

  @Input() vitals: VitalMasterModel[] = [];
  @Input() vitalColumns: VitalColumn[] = [];
  @Input() patientId: string = '';
  @Input() admissionId: string = '';
  @Input() patientGender: string = '';

  slotOptions = [
    { id: '00:30', label: '30 Minutes' },
    { id: '01:00', label: '01 Hours' },
    { id: '02:00', label: '02 Hours' },
    { id: '04:00', label: '04 Hours' },
    { id: '06:00', label: '06 Hours' },
    { id: '08:00', label: '08 Hours' },
    { id: '12:00', label: '12 Hours' }
  ];
  selectedSlotId: string = '02:00';

  enabledMap: Record<string, boolean> = {};
  minValueMap: Record<string, number> = {};
  maxValueMap: Record<string, number> = {};

  private currentConfigId: string | null = null;
  private detailIdByVitalId: Record<string, string> = {};

  private readonly emptyGuid = '00000000-0000-0000-0000-000000000000';

  constructor(
    public activeModal: NgbActiveModal,
    private vitalConfigurationService: VitalConfigurationService,
    private modalService: NgbModal,
    private commonMethod: CommonMethod
  ) { }

  ngOnInit(): void {
    const gender = (this.patientGender || '').toUpperCase(); // 'MALE' | 'FEMALE' | ''

    (this.vitals || []).forEach(v => {
      // Default: bind min/max from vital parameter master data
      this.minValueMap[v.id] = Number(v.minimumValue ?? 0);
      this.maxValueMap[v.id] = Number(v.maximumValue ?? 0);

      const applicableGender = (v.applicableGender || 'BOTH').toUpperCase(); // BOTH / MALE / FEMALE
      const matchesGender =
        applicableGender === 'BOTH' ||
        !gender ||
        applicableGender === gender;

      const charting = v.applicableforCharting === true;

      // Default activeStatus: true when matches gender AND is applicable for charting
      this.enabledMap[v.id] = matchesGender && charting;
    });

    this.loadExistingConfiguration();
  }

  /** Vitals filtered by patient gender: FEMALE → show only for female; MALE → show only for male; BOTH → show for both */
  get vitalsToShow(): VitalMasterModel[] {
    const gender = (this.patientGender || '').trim().toUpperCase();
    if (!gender) return this.vitals || [];
    return (this.vitals || []).filter(v => {
      const applicableGender = ((v.applicableGender || 'BOTH') + '').trim().toUpperCase();
      if (applicableGender === 'BOTH') return true;
      return applicableGender === gender;
    });
  }

  trackByVitalId(_: number, item: VitalMasterModel): string {
    return item.id;
  }

  /** True when every visible vital row is active (header “select all” checkbox). */
  get allActiveSelected(): boolean {
    const list = this.vitalsToShow;
    if (!list.length) {
      return false;
    }
    return list.every((v) => !!this.enabledMap[v.id]);
  }

  onToggleAllActive(checked: boolean): void {
    for (const v of this.vitalsToShow) {
      this.enabledMap[v.id] = checked;
    }
  }

  onToggle(vitalId: string, value: boolean): void {
    this.enabledMap[vitalId] = value;
  }

  onEdit(vitalId: string): void {
    const vital = (this.vitals || []).find(v => v.id === vitalId);
    if (!vital) return;

    const modalRef = this.modalService.open(VitalConfigurationComponent, {
      size: 'md',
      backdrop: 'static',
      centered: true,
      windowClass: 'vital-config-modal vital-config-edit-modal'
    });

    modalRef.componentInstance.vitalId = vitalId;
    modalRef.componentInstance.vitalName = vital.displayText || '';
    modalRef.componentInstance.unit = vital.unit || '';
    modalRef.componentInstance.minValue = this.minValueMap[vitalId] ?? 0;
    modalRef.componentInstance.maxValue = this.maxValueMap[vitalId] ?? 0;
    modalRef.componentInstance.onlyNumericValue = !!this.enabledMap[vitalId];

    modalRef.result
      .then((result: any) => {
        if (!result) return;
        this.enabledMap[vitalId] = !!result.activeStatus;
        this.minValueMap[vitalId] = Number(result.minValue ?? 0);
        this.maxValueMap[vitalId] = Number(result.maxValue ?? 0);
      })
      .catch(() => { });
  }

  private parseTimeToMinutes(value: any): number {
    // Backend time is a string like "00:30"
    if (typeof value === 'string') {
      const m = value.match(/^(\d{2}):(\d{2})$/);
      if (m) {
        const hh = parseInt(m[1], 10);
        const mm = parseInt(m[2], 10);
        return (isNaN(hh) ? 0 : hh) * 60 + (isNaN(mm) ? 0 : mm);
      }
    }

    // Fallback: handle ISO datetime if backend still sends DateTime string
    const d = new Date(value);
    const ms = d.getTime();
    return isNaN(ms) ? 0 : ms;
  }

  private loadExistingConfiguration(): void {
    if (!this.patientId) return;
    const filter = new Filter();
    filter.page = 1;
    filter.perPage = 1000;

    this.vitalConfigurationService
      .getVitalConfigurations(filter, '', this.patientId)
      .then((resp: any) => {
        const list: VitalConfigurationDTO[] = resp?.body ?? [];
        const match = list
          .filter(x => !this.admissionId || x.admissionId === this.admissionId)
          .sort((a, b) => {
            const ta = this.parseTimeToMinutes(a.time as any);
            const tb = this.parseTimeToMinutes(b.time as any);
            return tb - ta;
          })[0];

        if (!match) return;
        this.currentConfigId = match.id;

        if (match.time) {
          // Backend may return either:
          // 1) ISO datetime string: "1970-01-01T02:00:00.000Z"
          // 2) time-only text: "02:00"
          const timeValue: any = match.time as any;
          if (typeof timeValue === 'string' && /^\d{2}:\d{2}$/.test(timeValue)) {
            this.selectedSlotId = timeValue;
          } else {
            const t = new Date(timeValue);
            const hh = String(t.getUTCHours()).padStart(2, '0');
            const mm = String(t.getUTCMinutes()).padStart(2, '0');
            this.selectedSlotId = `${hh}:${mm}`;
          }
        }

        (match.vitalConfigurationDetails || []).forEach(d => {
          this.detailIdByVitalId[d.vitalId] = d.id;
          this.enabledMap[d.vitalId] = !!d.activeStatus;
          this.minValueMap[d.vitalId] = (d.minValue ?? 0) as number;
          this.maxValueMap[d.vitalId] = (d.maxValue ?? 0) as number;
        });
      })
      .catch(() => {
        // ignore load failure; user can still configure and save
      });
  }

  onAdd(): void {
    const tenantId = this.commonMethod.getTokenValue('TenantId') || '';
    const facilityId = this.commonMethod.getTokenValue('FacilityId') || this.emptyGuid;

    const dto: VitalConfigurationDTO = {
      id: this.currentConfigId || this.emptyGuid,
      admissionId: this.admissionId || this.emptyGuid,
      patientId: this.patientId || this.emptyGuid,
      tenantId: tenantId || undefined,
      facilityId: facilityId !== this.emptyGuid ? facilityId : undefined,
      // Backend DTO expects time-only string e.g. "00:30"
      time: this.selectedSlotId,
      // Insert only vitals applicable to this patient's gender (same list as vitalsToShow)
      vitalConfigurationDetails: this.vitalsToShow.map(v => {
        const detailId = this.detailIdByVitalId[v.id] || this.emptyGuid;
        const detail: VitalConfigurationDetailDTO = {
          id: detailId,
          vitalConfigurationId: this.currentConfigId || this.emptyGuid,
          vitalId: v.id,
          minValue: Number(this.minValueMap[v.id] ?? 0),
          maxValue: Number(this.maxValueMap[v.id] ?? 0),
          activeStatus: !!this.enabledMap[v.id]
        };
        return detail;
      })
    };

    if (this.currentConfigId) {
      this.vitalConfigurationService
        .update(this.currentConfigId, dto)
        .then(() => {
          this.activeModal.close(dto);
        })
        .catch(() => {
          // keep modal open on failure
        });
    } else {
      this.vitalConfigurationService
        .create(dto)
        .then((result: any) => {
          if (result?.id) this.currentConfigId = result.id;
          this.activeModal.close(dto);
        })
        .catch(() => {
          // keep modal open on failure
        });
    }
  }

  onClose(): void {
    this.activeModal.dismiss();
  }

}
