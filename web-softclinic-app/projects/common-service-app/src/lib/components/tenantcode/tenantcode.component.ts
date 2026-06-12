import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ErrorResponse, RejectedResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { TenantCodeConfigurationFacility, TenantcodeModel } from '../../models/tenantcode-model';
import { TenantcodeService } from '../../services/tenantcode-service';
import { SharedService } from '../../services/shared.service';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'cmn-tenantcode',
  templateUrl: './tenantcode.component.html',
  styleUrls: ['./tenantcode.component.scss']
})
export class TenantcodeComponent implements OnInit {
  @ViewChild('stateTable', { static: true })
  private tableComponent: InlineEditableTableComponent;
  @ViewChild('patientTable', { static: true })
  private patientTable: InlineEditableTableComponent;
  @ViewChild('accoutnigTable', { static: true })
  private accoutnigTable: InlineEditableTableComponent;
  @ViewChild('hrTable', { static: true })
  private hrTable: InlineEditableTableComponent;
  @ViewChild('labTable', { static: true })
  private labTable: InlineEditableTableComponent;
  @ViewChild('pharmacyTable', { static: true })
  private pharmacyTable: InlineEditableTableComponent;
  @ViewChild('inventoryTable', { static: true })
  private inventoryTable: InlineEditableTableComponent;
  @ViewChild('cpoeTable', { static: true })
  private cpoeTable: InlineEditableTableComponent;
  @ViewChild('notificationTable', { static: true })
  private notificationTable: InlineEditableTableComponent;
  @ViewChild('ipdserviceTable', { static: true })
  private ipdserviceTable: InlineEditableTableComponent;
  @ViewChild('userTable', { static: true })
  private userComponent: InlineEditableTableComponent;
  @ViewChild('insuranceTable', { static: true })
  private insuranceTable: InlineEditableTableComponent;
  @ViewChild('assetManagementTable', { static: true })
  private assetManagementTable: InlineEditableTableComponent;
  @ViewChild('maintenanceTable', { static: true })
  private maintenanceTable: InlineEditableTableComponent;
  @ViewChild("facilitycodeModel", { static: true }) facilitycodeModel: TemplateRef<any>;

  item: TenantcodeModel[] = [];
  IdFormatListData: CommonDropdownModel[] = [];
  seperatorListData: CommonDropdownModel[] = [];
  resetMonthListData: CommonDropdownModel[] = [];
  codeGenerationTypeList: CommonDropdownModel[] = [];
  codeGenerationTypeStore: CommonDropdownModel[] = [];
  public errors: ErrorResponse[] = [];
  modalReference: NgbModalRef;
  router: any;
  facilityCodeSetup: TenantCodeConfigurationFacility[] = [];
  facilityCodeData: any;
  viewMode: boolean = false;

  constructor(
    private tenantcodeService: TenantcodeService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
    public sharedService: SharedService,
    public translationService: ResourceTranslationService
  ) { }
  step = 0;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }
  addCustomUser = (term) => ({ name: term });
  ngOnInit() {
    this.tenantcodeService.getidformatlist().then((response: any) => {
      this.IdFormatListData = response;
    });
    this.tenantcodeService.getseperatorlist().then((response: any) => {
      this.seperatorListData = response;
    });
    //retrive reset month data
    this.tenantcodeService.getresetmonthlist().then((response: any) => {
      this.resetMonthListData = response;
    });
    this.sharedService.fetch_Enum_From_CommonService("CodeGenerationType").then((response: any) => {
      this.codeGenerationTypeList = response.filter(x => x.id != 'STORE');
      this.codeGenerationTypeStore = response.filter(x => x.id != 'FACILITY');
    })
    this.bindcompoinsuranceservice();
    this.bindcompoassetmanagement();
    this.bindcompomaintenance();
    this.bindcompo();
    this.bindcompopatient();
    this.bindcompoaccouting();
    this.bindcompohr();
    this.bindcompolab();
    this.bindcompopharmacy();
    this.bindcompoinventory();
    this.bindcompocpoe();
    this.bindcompoipdservice();
    this.bindcomponotification();
    this.bindcompouser();
  }
  public bindcompo() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.findallconfiguration().then((response) => {
          resolve(response);
        });
      })
    );
  }
  public bindcompopatient() {
    this.patientTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.patientfindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }
  public bindcompoaccouting() {
    this.accoutnigTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.accountingfindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }
  public bindcompohr() {
    this.hrTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.hrfindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }
  public bindcompolab() {
    this.labTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.labfindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }
  public bindcompopharmacy() {
    this.pharmacyTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.pharmacyfindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }
  public bindcompoinventory() {
    this.inventoryTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.inventoryfindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }
  public bindcompocpoe() {
    this.cpoeTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.cpoefindallconfiguration().then((response) => {
          resolve(response);
        });
      })
    );
  }
  public bindcompoipdservice() {
    this.ipdserviceTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.ipdservicefindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }
  public bindcomponotification() {
    this.notificationTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.notificationfindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }
  public bindcompouser() {
    this.userComponent.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.userfindallconfiguration().then((response) => {
          resolve(response);
        });
      })
    );
  }
  public bindcompoinsuranceservice() {
    this.insuranceTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.insuranceservicefindallconfiguration().then((response) => {
          resolve(response);

        });
      })
    );
  }

  public bindcompoassetmanagement() {
    this.assetManagementTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.assetmanagementfindallconfiguration().then((response) => {
          resolve(response);
        });
      })
    );
  }

  public bindcompomaintenance() {
    this.maintenanceTable.bind(() =>
      new Promise((resolve, reject) => {
        this.tenantcodeService.maintenancefindallconfiguration().then((response) => {
          resolve(response);
        });
      })
    );
  }

  getSeperatorListName(id: string) {
    return id;
  }

  getIdFormatName(id: string) {
    return id;
  }

  getResetMonthName(id: string) {
    return id;
  }

  getcodeGenerationType(id: string) {
    return id;
  }

  public getData() {
    return this.tableComponent.dataSource.data;
  }
  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if (this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  getSRNumber() {
    let TableRecord = this.tableComponent.dataSource.data;
    let srno = 0;
    if (TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
  }

  async CodeGenerationChange(row: TenantcodeModel) {
    this.viewMode = false;
    this.setFacilityData(row);
  }

  async CodeGenerationStoreChange(row: TenantcodeModel) {
    this.viewMode = false;
    this.setStoreData(row);
  }

  async CodeGenerationEventChange(row: TenantcodeModel) {
    this.viewMode = false;
    this.setEventData(row);
  }

  async setFacilityData(row: TenantcodeModel) {
    if (row.codeGenerationUsing.toLowerCase() == "facility") {
      const facilitydata = await this.sharedService.getFacilityList("", "");
      console.log(this.viewMode)
      this.facilityCodeSetup = new Array<TenantCodeConfigurationFacility>();
      if (row.tenantCodeConfigurationFacility != undefined && row.tenantCodeConfigurationFacility.length > 0) {
        this.facilityCodeSetup = row.tenantCodeConfigurationFacility;
        this.facilityCodeSetup.forEach((x) => {
          x.facilityName = facilitydata.value.find(k => k.id == x.facilityId)?.displayName;
        })
        facilitydata.value.forEach((item: any) => {
          const exists = this.facilityCodeSetup.some(x => x.facilityId === item.id);
          if (!exists) {
            this.facilityCodeSetup.push({
              facilityId: item.id,
              storeId: '00000000-0000-0000-0000-000000000000',
              facilityName: item.displayName,
              storeName: '',
              eventId: '00000000-0000-0000-0000-000000000000',
              eventName: '',
              codeType: row.codeType,
              formatType: row.formatType,
              prefix: row.prefix,
              seperator: row.seperator,
              codeDigit: row.codeDigit,
              sequence: row.sequence,
              codeSample: row.codeSample,
              resetMonth: row.resetMonth,
              seriesType: row.seriesType,
              parentApplicable: row.parentApplicable,
              parentId: row.parentId,
              id: '00000000-0000-0000-0000-000000000000',
              code: '',
              name: '',
              status: '',
              displayName: '',
              checked: false,
              tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
            });
          }
        });
      } else {
        facilitydata.value.forEach((item: any) => {
          this.facilityCodeSetup.push({
            facilityId: item.id,
            storeId: '00000000-0000-0000-0000-000000000000',
            facilityName: item.displayName,
            storeName: '',
            eventId: '00000000-0000-0000-0000-000000000000',
            eventName: '',
            codeType: row.codeType,
            formatType: row.formatType,
            prefix: row.prefix,
            seperator: row.seperator,
            codeDigit: row.codeDigit,
            sequence: row.sequence,
            codeSample: row.codeSample,
            resetMonth: row.resetMonth,
            seriesType: row.seriesType,
            parentApplicable: row.parentApplicable,
            parentId: row.parentId,
            id: '00000000-0000-0000-0000-000000000000',
            code: '',
            name: '',
            status: '',
            displayName: '',
            checked: false,
            tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
          });
        });
      }
      // this.facilityCodeSetup.push(row);
      console.log(this.facilityCodeSetup);
      this.openCodeFaclilityModel();
    }
  }

  async setStoreData(row: TenantcodeModel) {
    if (row.codeGenerationUsing.toLowerCase() == "store") {
      const storedata = await this.sharedService.getStoreList("", "id,name,displayName,facilityId");
      const facilitydata = await this.sharedService.getFacilityList("", "");
      const eventdata = await this.sharedService.geteventList("", "id,name,displayName,codeType");
      // this.facilityCodeSetup.push(
      //   ...facilitydata.value.map((item: any) => ({
      //     facilityId: item.id,
      //     facilityName: item.name
      //   }))
      // );

      console.log(this.viewMode)
      this.facilityCodeSetup = new Array<TenantCodeConfigurationFacility>();
      if (row.tenantCodeConfigurationFacility != undefined && row.tenantCodeConfigurationFacility.length > 0) {
        this.facilityCodeSetup = row.tenantCodeConfigurationFacility;
        this.facilityCodeSetup.forEach((x) => {
          x.facilityName = facilitydata.value.find(k => k.id == x.facilityId)?.displayName;
          x.storeName = storedata.value.find(k => k.id == x.storeId)?.displayName;
        })
        storedata.value.forEach((item: any) => {
          const exists = this.facilityCodeSetup.some(x => x.storeId === item.id);
          if (!exists) {
            this.facilityCodeSetup.push({
              facilityId: item.facilityId,
              storeId: item.id,
              storeName: item.displayName,
              facilityName: facilitydata.value.find(k => k.id == item.facilityId)?.displayName || 'Unknown Facility',
              eventId: '00000000-0000-0000-0000-000000000000', // No event
              eventName: '', // Empty event name
              codeType: row.codeType,
              formatType: row.formatType,
              prefix: row.prefix,
              seperator: row.seperator,
              codeDigit: row.codeDigit,
              sequence: row.sequence,
              codeSample: row.codeSample,
              resetMonth: row.resetMonth,
              seriesType: row.seriesType,
              parentApplicable: row.parentApplicable,
              parentId: row.parentId,
              id: '00000000-0000-0000-0000-000000000000',
              code: '',
              name: '',
              status: '',
              displayName: '',
              checked: false,
              tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
            });
          }
        });
      } else {
        storedata.value.forEach((item: any) => {
          this.facilityCodeSetup.push({
            facilityId: item.facilityId,
            storeId: item.id,
            storeName: item.displayName,
            facilityName: facilitydata.value.find(k => k.id == item.facilityId)?.displayName || 'Unknown Facility',
            eventId: '00000000-0000-0000-0000-000000000000', // No event
            eventName: '', // Empty event name
            codeType: row.codeType,
            formatType: row.formatType,
            prefix: row.prefix,
            seperator: row.seperator,
            codeDigit: row.codeDigit,
            sequence: row.sequence,
            codeSample: row.codeSample,
            resetMonth: row.resetMonth,
            seriesType: row.seriesType,
            parentApplicable: row.parentApplicable,
            parentId: row.parentId,
            id: '00000000-0000-0000-0000-000000000000',
            code: '',
            name: '',
            status: '',
            displayName: '',
            checked: false,
            tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
          });
        });
      }
      // this.facilityCodeSetup.push(row);
      console.log(this.facilityCodeSetup);
      this.openCodeFaclilityModel();
    }
  }

  async setEventData(row: TenantcodeModel) {
    if (row.codeGenerationUsing.toLowerCase() == "store") {
      const storedata = await this.sharedService.getStoreList("", "id,name,displayName,facilityId");
      const facilitydata = await this.sharedService.getFacilityList("", "");
      const eventdata = await this.sharedService.geteventList("", "id,name,displayName,codeType");

      console.log(this.viewMode);
      this.facilityCodeSetup = new Array<TenantCodeConfigurationFacility>();

      if (row.tenantCodeConfigurationFacility != undefined && row.tenantCodeConfigurationFacility.length > 0) {
        this.facilityCodeSetup = row.tenantCodeConfigurationFacility;

        this.facilityCodeSetup.forEach((x) => {
          x.facilityName = facilitydata.value.find(k => k.id == x.facilityId)?.displayName;
          x.storeName = storedata.value.find(k => k.id == x.storeId)?.displayName;
          x.eventName = eventdata.value.find(k => k.id == x.eventId)?.displayName;
        });

        // Check if there are events
        if (eventdata.value && eventdata.value.length > 0) {
          // Create rows for every combination of store and event
          storedata.value.forEach((storeItem: any) => {
            eventdata.value.forEach((eventItem: any) => {
              // Ensure the event's codeType matches the row's codeType
              if (eventItem.codeType === row.codeType) {
                // Check if the store-event combination already exists
                const exists = this.facilityCodeSetup.some(x => x.storeId === storeItem.id && x.eventId === eventItem.id);

                if (!exists) {
                  // If it does not exist, show data by store only
                  this.facilityCodeSetup.push({
                    facilityId: storeItem.facilityId,
                    storeId: storeItem.id,
                    storeName: storeItem.displayName,
                    facilityName: facilitydata.value.find(k => k.id == storeItem.facilityId)?.displayName || 'Unknown Facility',
                    eventId: eventItem.id,
                    eventName: eventItem.displayName,
                    codeType: row.codeType,
                    formatType: row.formatType,
                    prefix: row.prefix,
                    seperator: row.seperator,
                    codeDigit: row.codeDigit,
                    sequence: row.sequence,
                    codeSample: row.codeSample,
                    resetMonth: row.resetMonth,
                    seriesType: row.seriesType,
                    parentApplicable: row.parentApplicable,
                    parentId: row.parentId,
                    id: '00000000-0000-0000-0000-000000000000',
                    code: '',
                    name: '',
                    status: '',
                    displayName: '',
                    checked: false,
                    tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
                  });
                }
                // } else {
                //   // If it exists, show data by event and store
                //   this.facilityCodeSetup.push({
                //     facilityId: storeItem.facilityId,
                //     storeId: storeItem.id,
                //     storeName: storeItem.displayName,
                //     facilityName: facilitydata.value.find(k => k.id == storeItem.facilityId)?.displayName || 'Unknown Facility',
                //     eventId: eventItem.id,
                //     eventName: eventItem.displayName,
                //     codeType: row.codeType,
                //     formatType: row.formatType,
                //     prefix: row.prefix,
                //     seperator: row.seperator,
                //     codeDigit: row.codeDigit,
                //     sequence: row.sequence,
                //     codeSample: row.codeSample,
                //     resetMonth: row.resetMonth,
                //     seriesType: row.seriesType,
                //     parentApplicable: row.parentApplicable,
                //     parentId: row.parentId,
                //     id: '00000000-0000-0000-0000-000000000000',
                //     code: '',
                //     name: '',
                //     status: '',
                //     displayName: '',
                //     checked: false,
                //     tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
                //   });
                // }
              }
            });
          });
        } else {
          // If no events exist, create rows store-wise only
          storedata.value.forEach((storeItem: any) => {
            const exists = this.facilityCodeSetup.some(x => x.storeId === storeItem.id);
            if (!exists) {
              this.facilityCodeSetup.push({
                facilityId: storeItem.facilityId,
                storeId: storeItem.id,
                storeName: storeItem.displayName,
                facilityName: facilitydata.value.find(k => k.id == storeItem.facilityId)?.displayName || 'Unknown Facility',
                eventId: '00000000-0000-0000-0000-000000000000', // No event
                eventName: '', // Empty event name
                codeType: row.codeType,
                formatType: row.formatType,
                prefix: row.prefix,
                seperator: row.seperator,
                codeDigit: row.codeDigit,
                sequence: row.sequence,
                codeSample: row.codeSample,
                resetMonth: row.resetMonth,
                seriesType: row.seriesType,
                parentApplicable: row.parentApplicable,
                parentId: row.parentId,
                id: '00000000-0000-0000-0000-000000000000',
                code: '',
                name: '',
                status: '',
                displayName: '',
                checked: false,
                tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
              });
            }
          });
        }
      } else {
        // If tenantCodeConfigurationFacility is empty, create rows store-event wise (if events exist)
        if (eventdata.value && eventdata.value.length > 0) {
          storedata.value.forEach((storeItem: any) => {
            eventdata.value.forEach((eventItem: any) => {
              // Ensure that the event's codeType matches the row's codeType
              if (eventItem.codeType === row.codeType) {
                this.facilityCodeSetup.push({
                  facilityId: storeItem.facilityId,
                  storeId: storeItem.id,
                  storeName: storeItem.displayName,
                  facilityName: facilitydata.value.find(k => k.id == storeItem.facilityId)?.displayName || 'Unknown Facility',
                  eventId: eventItem.id,
                  eventName: eventItem.displayName,
                  codeType: row.codeType,
                  formatType: row.formatType,
                  prefix: row.prefix,
                  seperator: row.seperator,
                  codeDigit: row.codeDigit,
                  sequence: row.sequence,
                  codeSample: row.codeSample,
                  resetMonth: row.resetMonth,
                  seriesType: row.seriesType,
                  parentApplicable: row.parentApplicable,
                  parentId: row.parentId,
                  id: '00000000-0000-0000-0000-000000000000',
                  code: '',
                  name: '',
                  status: '',
                  displayName: '',
                  checked: false,
                  tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
                });
              }
              // if(eventItem.codeType !== row.codeType) {
              //   storedata.value.forEach((storeItem: any) => {
              //     this.facilityCodeSetup.push({
              //       facilityId: storeItem.facilityId,
              //       storeId: storeItem.id,
              //       storeName: storeItem.displayName,
              //       facilityName: facilitydata.value.find(k => k.id == storeItem.facilityId)?.displayName || 'Unknown Facility',
              //       eventId: '00000000-0000-0000-0000-000000000000', // No event
              //       eventName: '', // Empty event name
              //       codeType: row.codeType,
              //       formatType: row.formatType,
              //       prefix: row.prefix,
              //       seperator: row.seperator,
              //       codeDigit: row.codeDigit,
              //       sequence: row.sequence,
              //       codeSample: row.codeSample,
              //       resetMonth: row.resetMonth,
              //       seriesType: row.seriesType,
              //       parentApplicable: row.parentApplicable,
              //       parentId: row.parentId,
              //       id: '00000000-0000-0000-0000-000000000000',
              //       code: '',
              //       name: '',
              //       status: '',
              //       displayName: '',
              //       checked: false,
              //       tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
              //     });
              //   });
              // }
            });
          });

        } else {
          // If no events exist, create rows store-wise only
          storedata.value.forEach((storeItem: any) => {
            this.facilityCodeSetup.push({
              facilityId: storeItem.facilityId,
              storeId: storeItem.id,
              storeName: storeItem.displayName,
              facilityName: facilitydata.value.find(k => k.id == storeItem.facilityId)?.displayName || 'Unknown Facility',
              eventId: '00000000-0000-0000-0000-000000000000', // No event
              eventName: '', // Empty event name
              codeType: row.codeType,
              formatType: row.formatType,
              prefix: row.prefix,
              seperator: row.seperator,
              codeDigit: row.codeDigit,
              sequence: row.sequence,
              codeSample: row.codeSample,
              resetMonth: row.resetMonth,
              seriesType: row.seriesType,
              parentApplicable: row.parentApplicable,
              parentId: row.parentId,
              id: '00000000-0000-0000-0000-000000000000',
              code: '',
              name: '',
              status: '',
              displayName: '',
              checked: false,
              tenantCodeConfigurationDtlId: '00000000-0000-0000-0000-000000000000'
            });
          });
        }
      }

      console.log(this.facilityCodeSetup);
      this.openCodeFaclilityModel();
    }
  }


  editDataBind(row) {
    if (row.codeGenerationUsing.toLowerCase() == "facility") {
      this.viewMode = false;
      this.setFacilityData(row);
    }
  }

  editStoreDataBind(row) {
    if (row.codeGenerationUsing.toLowerCase() == "store") {
      this.viewMode = false;
      this.setStoreData(row);
    }
  }

  editEventDataBind(row) {
    if (row.codeGenerationUsing.toLowerCase() == "store") {
      this.viewMode = false;
      this.setEventData(row);
    }
  }

  openCodeFaclilityModel() {
    this.modalReference = this.common.OpenNgbModal(
      this.facilitycodeModel,
      false,
      true,
      null,
      'lg',
      "modal-fullscreen appointment-custom sidebarModal-95percent"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  formatTypeChange(row: TenantcodeModel) {
    if (row.formatType.replace(' ', '') === 'UserDefined') {
      row.codeDigit = 0;
      row.resetMonth = '';
      row.prefix = '';
      row.seperator = '';
    }
    else if (row.formatType.replace(' ', '') != 'Year') {
      row.resetMonth = '';
      row.codeDigit = 5;
    }
    else {
      row.codeDigit = 5;
    }
  }

  onRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.update(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.tableComponent.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.create(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.tableComponent.refresh();
        }
      );
    }
  }
  onUserRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.update(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.tableComponent.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.create(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.tableComponent.refresh();
        }
      );
    }
  }
  onNotificationRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.notificationupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.notificationTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.notificationcreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.notificationTable.refresh();
        }
      );
    }
  }
  onPatientRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.patientupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.patientTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.patientcreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.patientTable.refresh();
        }
      );
    }

  }
  onAccoutingRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.accountingupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.accoutnigTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.accountingcreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.accoutnigTable.refresh();
        }
      );
    }

  }
  onHrRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.hrupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.hrTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.hrcreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.hrTable.refresh();
        }
      );
    }

  }
  onLabRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.labupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.labTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.labcreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.labTable.refresh();
        }
      );
    }

  }
  onPharmacyRowEdit(item: any) {
    item.codeDigit = Number(item.codeDigit);
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.pharmacyupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.pharmacyTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.pharmacycreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.pharmacyTable.refresh();
        }
      );
    }

  }
  onInventoryRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.inventoryupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.inventoryTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.inventorycreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.inventoryTable.refresh();
        }
      );
    }

  }
  onCpoeRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.cpoeupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.cpoeTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.cpoecreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.cpoeTable.refresh();
        }
      );
    }

  }

  onIpdserviceRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.ipdserviceupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.ipdserviceTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.ipdservicecreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.ipdserviceTable.refresh();
        }
      );
    }
  }

  onInsuranceserviceRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.insuranceserviceupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.insuranceTable.refresh();
      }
      );
    }
    else {
      this.tenantcodeService.insurancecreate(item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.insuranceTable.refresh();
        }
      );
    }
  }

  onAssetManagementRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.assetmanagementupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.assetManagementTable.refresh();
      });
    }
    else {
      this.tenantcodeService.assetmanagementcreate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.assetManagementTable.refresh();
      });
    }
  }

  onMaintenanceRowEdit(item: any) {
    item.tenantCodeConfigurationFacility = this.facilityCodeData;
    if (item.id != "00000000-0000-0000-0000-000000000000") {
      this.tenantcodeService.maintenanceupdate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.maintenanceTable.refresh();
      });
    }
    else {
      this.tenantcodeService.maintenancecreate(item).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.maintenanceTable.refresh();
      });
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["generalmaster/dashboard"]);
  }

  validateNumber(event) {
    if (event.which > 48 && event.which <= 57)
      return true;
    else
      return false;
  }

  onViewClick(item: any) {
    this.viewMode = true;
    this.setFacilityData(item);
  }

  onStoreViewClick(item: any) {
    this.viewMode = true;
    this.setStoreData(item);
  }

  onEventViewClick(item: any) {
    this.viewMode = true;
    this.setEventData(item);
  }

  OnModalClose(event) {
    this.modalReference.close();
    this.facilityCodeData = event;
  }
}
