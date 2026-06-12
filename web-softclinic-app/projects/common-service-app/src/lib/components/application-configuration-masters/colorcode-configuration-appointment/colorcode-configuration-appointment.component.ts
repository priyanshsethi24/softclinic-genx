import { Component, Input, OnInit, AfterViewInit, ChangeDetectorRef } from "@angular/core";
import { ViewContainerRef } from "@angular/core";
import { ColorPickerService } from "ngx-color-picker";
import { FormGroup } from "@angular/forms";
import { ApplicationConfigurationMasterModel } from "../../../models/application-configuration-master-model";
import { SharedService } from "../../../services/shared.service";
import { ApplicationConfigurationMasterService } from "../../../services/application-configuration-master-service";
import { IDropdownSettings } from 'ng-multiselect-dropdown';

/** Single insurance row for backend: insuranceDetails JSON */
export interface InsuranceDetailItem {
  InsuranceId: string;
  InsuranceName: string;
  ColorCode: string;
  IsChecked: boolean;
}

/** Item for multi-select dropdown (id + display text). id/text used by ng-multiselect-dropdown; InsuranceId/InsuranceName for backend. */
export interface InsuranceDropdownItem {
  id: string;
  text: string;
  InsuranceId: string;
  InsuranceName: string;
}

@Component({
  selector: "cmn-colorcode-configuration-appointment",
  templateUrl: "./colorcode-configuration-appointment.component.html",
  styleUrls: ["./colorcode-configuration-appointment.component.scss"],
})
export class ColorcodeConfigurationAppointmentComponent implements OnInit, AfterViewInit {
  @Input() item: ApplicationConfigurationMasterModel =
    new ApplicationConfigurationMasterModel();
  @Input() isEdit: boolean = false;
  @Input() submitted: boolean;
  @Input() formGroup: FormGroup;

  insuranceDropdownData: InsuranceDropdownItem[] = [];
  /** Bound to ng-multiselect-dropdown [(ngModel)] */
  selectedInsuranceItems: InsuranceDropdownItem[] = [];
  /** Selected insurances with color for UI (same order as selected in dropdown, with ColorCode) */
  selectedInsuranceWithColors: InsuranceDetailItem[] = [];
  dropdownSettings: IDropdownSettings = {
    singleSelection: false,
    defaultOpen: false,
    idField: 'id',
    textField: 'text',
    selectAllText: 'Select All',
    unSelectAllText: 'UnSelect All',
    enableCheckAll: true,
    itemsShowLimit: 2,
    allowSearchFilter: true,
    maxHeight: 260
  };

  constructor(
    private applicationconfigurationMasterService: ApplicationConfigurationMasterService,
    public vcRef: ViewContainerRef,
    private cpService: ColorPickerService,
    private sharedService: SharedService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.loadStaticInsuranceData();
    this.applicationconfigurationMasterService.colorsCode.subscribe(
      (element) => {
        if (element != null || element != undefined) {
          this.item = element;
          this.loadFromInsuranceDetails();
        } else {
          this.item = this.item;
        }
      }
    );
    this.loadFromInsuranceDetails();
  }

  ngAfterViewInit(): void {
    // Force dropdown to receive data (new reference so ng-multiselect-dropdown re-binds)
    this.insuranceDropdownData = [...this.insuranceDropdownData];
    this.cdr.detectChanges();
  }

  initializeDropdownSettings() {
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: 'id',
      textField: 'text',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      enableCheckAll: true,
      itemsShowLimit: 2,
      allowSearchFilter: true
    };
  }

  /** Load dropdown data from OData API with fallback to static data */
  loadStaticInsuranceData() {
    this.sharedService.fetchOrganizationOdata('', 'id,name').then(response => {
      if (response && response?.value?.length > 0) {
        this.insuranceDropdownData = response.value.map(x => ({
          id: x.id,
          text: x.name,
          InsuranceId: x.id,
          InsuranceName: x.name
        }));
      } else {
        // Fallback to static data if API returns empty
        this.insuranceDropdownData = [];
      }
      this.cdr.detectChanges();
    }).catch(() => {
      // Fallback to static data on API error
      this.insuranceDropdownData = [];
      this.cdr.detectChanges();
    });
  }

  /** Parse item.insuranceDetails and sync dropdown + color list */
  loadFromInsuranceDetails() {
    if (!this.item.insuranceDetails || !this.insuranceDropdownData.length) {
      this.selectedInsuranceItems = [];
      this.selectedInsuranceWithColors = [];
      return;
    }
    try {
      const details: InsuranceDetailItem[] = JSON.parse(this.item.insuranceDetails);
      const checked = details.filter(d => d.IsChecked);
      this.selectedInsuranceItems = checked.map(d => {
        const opt = this.insuranceDropdownData.find(o => o.InsuranceId === d.InsuranceId);
        return opt || { id: d.InsuranceId, text: d.InsuranceName, InsuranceId: d.InsuranceId, InsuranceName: d.InsuranceName };
      });
      this.selectedInsuranceWithColors = checked.map(d => ({
        InsuranceId: d.InsuranceId,
        InsuranceName: d.InsuranceName,
        ColorCode: d.ColorCode || '#ffffff',
        IsChecked: true
      }));
    } catch {
      this.selectedInsuranceItems = [];
      this.selectedInsuranceWithColors = [];
    }
  }

  onEventLog(event: any, propertyName: string) {
    this.item[propertyName] = event;
    this.applicationconfigurationMasterService.colorsCode.next(this.item);
  }

  onInsuranceSelect(item: any, isSelected: boolean) {
    const insuranceId = item?.InsuranceId ?? item?.id;
    const insuranceName = item?.InsuranceName ?? item?.text;
    if (isSelected) {
      const exists = this.selectedInsuranceWithColors.some(s => s.InsuranceId === insuranceId);
      if (!exists) {
        this.selectedInsuranceWithColors.push({
          InsuranceId: String(insuranceId),
          InsuranceName: String(insuranceName),
          ColorCode: '#ffffff',
          IsChecked: true
        });
      }
    } else {
      this.selectedInsuranceWithColors = this.selectedInsuranceWithColors.filter(
        s => s.InsuranceId !== insuranceId
      );
    }
    this.persistInsuranceDetails();
  }

  onInsuranceSelectAll(items: any[]) {
    // Preserve already-picked colors if user previously selected some items
    const existingColorById = new Map(
      this.selectedInsuranceWithColors.map(x => [x.InsuranceId, x.ColorCode] as const)
    );

    this.selectedInsuranceWithColors = (items || []).map((it) => {
      const insuranceId = String(it?.InsuranceId ?? it?.id);
      const insuranceName = String(it?.InsuranceName ?? it?.text);
      return {
        InsuranceId: insuranceId,
        InsuranceName: insuranceName,
        ColorCode: existingColorById.get(insuranceId) ?? '#ffffff',
        IsChecked: true
      } as InsuranceDetailItem;
    });

    // Ensure ngModel selection list is in sync (dropdown usually updates this itself)
    this.selectedInsuranceItems = (items || []).map((it) => ({
      id: String(it?.id ?? it?.InsuranceId),
      text: String(it?.text ?? it?.InsuranceName),
      InsuranceId: String(it?.InsuranceId ?? it?.id),
      InsuranceName: String(it?.InsuranceName ?? it?.text)
    })) as InsuranceDropdownItem[];

    this.persistInsuranceDetails();
  }

  onInsuranceDeSelectAll() {
    this.selectedInsuranceWithColors = [];
    this.selectedInsuranceItems = [];
    this.persistInsuranceDetails();
  }

  onInsuranceColorChange(insurance: InsuranceDetailItem, colorCode: string) {
    insurance.ColorCode = colorCode;
    this.persistInsuranceDetails();
  }

  Ischeck() {
    this.applicationconfigurationMasterService.colorsCode.next(this.item);
    this.cdr.detectChanges();
  }

  /** Build insuranceDetails JSON from selected list and push to item */
  private persistInsuranceDetails() {
    const details: InsuranceDetailItem[] = this.insuranceDropdownData.map(
      (opt) => {
        const selected = this.selectedInsuranceWithColors.find(
          s => s.InsuranceId === opt.InsuranceId
        );
        return {
          InsuranceId: opt.InsuranceId,
          InsuranceName: opt.InsuranceName,
          ColorCode: selected?.ColorCode ?? '#ffffff',
          IsChecked: !!selected
        };
      }
    );
    this.item.insuranceDetails = JSON.stringify(details);
    this.applicationconfigurationMasterService.colorsCode.next(this.item);
  }
}
