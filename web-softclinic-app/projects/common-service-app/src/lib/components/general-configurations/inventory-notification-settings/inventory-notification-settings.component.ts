import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { FacilityService } from '../../../services/facility-service';
import { InventoryNotificationConfigurationModel } from '../../../models/inventory-notification-configuration-model';
import { InventoryNotificationService } from '../../../services/inventory-notification-settings-service';
import { RejectedResponse } from 'pck-api';
import { SharedService } from '../../../services/shared.service';
import { ReportTemplateConfigService } from '../../../services/report-template-config-service';
import { RoundOFFModel } from '../../../models/round-type-model';

@Component({
  selector: 'cmn-inventory-notification-settings',
  templateUrl: './inventory-notification-settings.component.html',
  styleUrls: ['./inventory-notification-settings.component.scss']
})
export class InventoryNotificationSettingsComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;

  formGroup = new FormGroup({
    FacilityId: new FormControl("", Validators.required),
    /*  SmsNumber: new FormControl(""),
     mobileNumber: new FormControl(""),
     EmailId: new FormControl("", Validators.email), */
    Whatsapp: new FormControl(""),
    RoundType: new FormControl(""),
    Sms: new FormControl(""),
    Days: new FormControl('', Validators.required),
  });

  ReportName = [
    { id: 'OPDCASH', display: 'OPD Cash' },
    { id: 'OPDCREDIT', display: 'OPD Credit' },
    { id: 'IPDCASH', display: 'IPD Cash' },
    { id: 'IPDCREDIT', display: 'IPD Credit' },
    { id: 'WALKIN', display: 'WalkIn' },
  ]

  // RoundType = [
  //   { id: 'UPPER', display: 'Upper' },
  //   { id: 'LOWER', display: 'Lower' },
  //   { id: 'NRCURRENCY', display: 'Nr. currency' },
  //   { id: 'NOROUND', display: 'No Round' },
  // ]

  item: InventoryNotificationConfigurationModel = new InventoryNotificationConfigurationModel();
  //roundOffMedel1: RoundOFFModel = new RoundOFFModel();
  submitted = false;
  // dropdownSettings: IDropdownSettings = {};
  facilityData: CommonDropdownModel[] = [];
  RoundTypeModel: any;
  // RoundType1: RoundTypeModel[] = [];
  roundOffMedel: RoundOFFModel[] = [];
  rounditem: RoundOFFModel;
  reportConfigData1: Array<RoundOFFModel>;
  mappedData: any[] = [];
  employeelist: any[] = [];
  showAll = true;
  facilityid: string;
  whatsappEmployeelist: any[] = [];
  emailEmployeelist: any = [];
  selectedSmsEmployeeNames: any = [];
  selectedwhatsappEmployeeNames: any = [];
  selectedEmailEmployeeNames: any = [];
  saveHidePa: boolean = false;
  editHidePa: boolean = false;
  cancelHidePa: boolean = false;
  PapersettingDetail: boolean = true;
  tenantId = this.common.getTokenValue("TenantId");

  dropdownSettings = {
    singleSelection: false,
    defaultOpen: false,
    idField: "id",
    textField: "name",
    selectAllText: "Select All",
    unSelectAllText: "UnSelect All",
    enableCheckAll: this.showAll,
    itemsShowLimit: 4,
    allowSearchFilter: true,
    maxHeight: 100
  };

  dropdownSettingsforWhatsapp = {
    singleSelection: false,
    defaultOpen: false,
    idField: "id",
    textField: "name",
    selectAllText: "Select All",
    unSelectAllText: "UnSelect All",
    enableCheckAll: this.showAll,
    itemsShowLimit: 4,
    allowSearchFilter: true,
  }
  roundname: any;
  roundtype: any;

  constructor(public translationService: ResourceTranslationService,
    public facilityService: FacilityService,
    private formValidationService: FormValidationService,
    private inventoryNotificationService: InventoryNotificationService,
    private sharedService: SharedService,
    public reportTemplateConfigService: ReportTemplateConfigService,
    public common: CommonMethod) { }

  ngOnInit(): void {
    this.employeeList();
    this.facilityService.fetchOdata("", "").then((response: any) => {
      this.facilityData = response.value;
    });
    this.item.status = "ACTIVE";
    this.formGroup.controls["mobileNumber_daysCount"];
    this.bindRoundNameReport();

    // this.sharedService.fetch_Enum_ReportName("RoundType").then((response: any) => {
    //   this.RoundTypeModel = response;
    // });
    // this.bindRoundType();
  }

  onFacilityIdSelection(id) {
    this.item.facilityId = id;
    this.inventoryNotificationService.getInventoryConfiguration(this.item.facilityId).then((res) => {
      if (res) {
        this.item = res;
        this.updateEmployeeNames();
      }
      else {
        this.item = new InventoryNotificationConfigurationModel();
        this.item.facilityId = id;
        this.updateEmployeeNames();
      }
    })

    this.getreporttemplatedata();

  }

  employeeList() {
    this.sharedService.fetchOdata('', '').then((response: any) => {
      this.employeelist = response.value;
      this.updateEmployeeLists();
    })
  }


  updateEmployeeNames() {
    if (Array.isArray(this.item.smsEmployeesId)) {
      this.selectedSmsEmployeeNames = this.employeelist
        .filter(employee => this.item.smsEmployeesId.includes(employee.id))
        .map(employee => ({ id: employee.id, name: employee.name }));
    } else {
      this.selectedSmsEmployeeNames = [];
    }

    // For WhatsApp
    if (Array.isArray(this.item.whatsappEmployeesId)) {
      this.selectedwhatsappEmployeeNames = this.employeelist
        .filter(employee => this.item.whatsappEmployeesId.includes(employee.id))
        .map(employee => ({ id: employee.id, name: employee.name }));
    } else {
      this.selectedwhatsappEmployeeNames = [];
    }

    // For Email
    if (Array.isArray(this.item.emailEmployeesId)) {
      this.selectedEmailEmployeeNames = this.employeelist
        .filter(employee => this.item.emailEmployeesId.includes(employee.id))
        .map(employee => ({ id: employee.id, name: employee.name }));
    } else {
      this.selectedEmailEmployeeNames = [];
    }

  }

  updateEmployeeLists() {
    this.employeelist = this.filterSelectedEmployees('sms');
    this.whatsappEmployeelist = this.filterSelectedEmployees('whatsapp');
    this.emailEmployeelist = this.filterSelectedEmployees('email');
  }


  filterSelectedEmployees(type: string) {
    let selectedEmployees: any[] = [];
    if (type === 'sms') {
      selectedEmployees = this.item.smsEmployeesId || [];
    } else if (type === 'whatsapp') {
      selectedEmployees = this.item.whatsappEmployeesId || [];
    } else if (type === 'email') {
      selectedEmployees = this.item.emailEmployeesId || [];
    }

    return this.employeelist.filter(employee => !selectedEmployees.includes(employee.id));

  }


  onWhatsappChange(event) {
    this.item.whatsapp = (event.target as HTMLInputElement).checked;
  }

  onSMSChange(event) {
    this.item.sms = (event.target as HTMLInputElement).checked;
  }

  onEmailChange(event) {
    this.item.email = (event.target as HTMLInputElement).checked;
  }

  onTextValueChangeSMS(field) {
    // this.item.SmsNumber[field.text] = field.value;
  }

  onTextValueChangeEmail(field) {
    // this.item.EmailId[field.text] = field.value;
  }

  onItemSelect(event: any, type: string) {
    const selectedId = event.id;

    if (type === 'sms') {
      if (!Array.isArray(this.item.smsEmployeesId)) {
        this.item.smsEmployeesId = [];
      }
      if (!this.item.smsEmployeesId.includes(selectedId)) {
        this.item.smsEmployeesId.push(selectedId);
      }
    } else if (type === 'whatsapp') {
      if (!Array.isArray(this.item.whatsappEmployeesId)) {
        this.item.whatsappEmployeesId = [];
      }
      if (!this.item.whatsappEmployeesId.includes(selectedId)) {
        this.item.whatsappEmployeesId.push(selectedId);
      }
    } else if (type === 'email') {
      if (!Array.isArray(this.item.emailEmployeesId)) {
        this.item.emailEmployeesId = [];
      }
      if (!this.item.emailEmployeesId.includes(selectedId)) {
        this.item.emailEmployeesId.push(selectedId);
      }
    }
    // this.updateEmployeeLists();
    this.updateEmployeeNames();
  }

  onDeSelect(event: any, type: string) {
    const deselectedId = event.id;
    if (type === 'sms') {
      this.item.smsEmployeesId = this.item.smsEmployeesId?.filter(id => id !== deselectedId);
    } else if (type === 'whatsapp') {
      this.item.whatsappEmployeesId = this.item.whatsappEmployeesId?.filter(id => id !== deselectedId);
    } else if (type === 'email') {
      this.item.emailEmployeesId = this.item.emailEmployeesId?.filter(id => id !== deselectedId);
    }
    this.updateEmployeeNames();
    // this.updateEmployeeLists();
  }

  cancelButtonReport(event) {
    if (event) {
      this.saveHidePa = false;
      this.cancelHidePa = false;
      this.editHidePa = false;
      this.PapersettingDetail = true;
    } else {
      this.saveHidePa = true;
      this.cancelHidePa = true;
      this.editHidePa = true;
      this.PapersettingDetail = false;
    }
  }
  EditButtonReport(event) {
    if (event) {
      this.saveHidePa = true;
      this.editHidePa = true;
      this.cancelHidePa = true;
      this.PapersettingDetail = false;
    } else {
      this.saveHidePa = false;
      this.editHidePa = false;
      this.cancelHidePa = false;
      this.PapersettingDetail = true;
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.item.smsEmployeesId = (this.selectedSmsEmployeeNames || []).map(emp => emp.id).filter(Boolean);
    this.item.whatsappEmployeesId = (this.selectedwhatsappEmployeeNames || []).map(emp => emp.id).filter(Boolean);
    this.item.emailEmployeesId = (this.selectedEmailEmployeeNames || []).map(emp => emp.id).filter(Boolean);

    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;

      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }
      if (this.item.id) {
        this.inventoryNotificationService.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            this.submitted = false;
            this.item = new InventoryNotificationConfigurationModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
            (button as HTMLElement).removeAttribute('disabled');
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      } else {
        this.inventoryNotificationService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.submitted = false;
            this.item = new InventoryNotificationConfigurationModel();
            this.item.status = "ACTIVE";
            this.formGroup.markAsUntouched();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    } catch (error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  onRowEdit(event: any) {
    this.rounditem = event;
    this.rounditem.facilityId = this.item.facilityId;

    // Ensure reportConfigData1 is already fetched
    const reportdata = this.reportConfigData1.find(x =>
      x.facilityId === this.rounditem.facilityId &&
      x.roundName === this.rounditem.roundName
    );

    if (reportdata) {
      this.rounditem.id = reportdata.id;
      this.reportTemplateConfigService.Roundupdate(this.rounditem).then(() => {
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
    } else {
      this.reportTemplateConfigService.Roundcreate(this.rounditem).then(() => {
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
    }
  }

  async getreporttemplatedata() {
    if (this.item.facilityId) {
      this.reportConfigData1 = await this.reportTemplateConfigService.getreportDataByFacility1(this.item.facilityId);
      this.bindRoundNameReport();
    }
  }

  public bindRoundNameReport() {
    let mappedData = this.ReportName.map((item) => {
      const matched = this.reportConfigData1?.find(x => x.roundName === item.id && x.facilityId === this.item.facilityId);
      console.log("matched", matched);

      return {
        roundName: item.id,
        facilityId: this.item.facilityId,
        tenantId: this.tenantId,
        roundType: matched ? matched.roundType : ''
      };
    });
    this.tableComponent.bind(() =>
      new Promise((resolve) => {
        resolve(mappedData);
      })
    );
    this.tableComponent.refresh();

    // Fetch dropdown values
    this.sharedService.fetch_Enum_ReportName("RoundType").then((response: any) => {
      this.RoundTypeModel = response;
    });
  }

}
