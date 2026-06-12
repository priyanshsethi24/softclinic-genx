import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { CommonDropdownModel, ResourceTranslationService, TableActionColumn, TableColumn, TableComponent, MatSelectComponent, CommonMethod, OrdermasterModel, LabordersModel } from 'pck-general-components';
import { ConsumableOrderModel } from '../../../models/consumable-order-model';
import { MedicationdetailsModel } from '../../../models/medicationdetails-model';
import { displayGridData } from '../../../models/ordermaster-model';
import { PatientorderService } from '../../../services/patientorder-service';
import { SharedService } from '../../../services/shared.service';
import { PatientOrderHistoryTableComponent } from './patient-order-history-table/patient-order-history-table.component';
import { PatientConsultationSoapNotesModel } from '../../../models/patient-consultation-soap-notes-model';

@Component({
  selector: 'cpoe-patient-order-history',
  templateUrl: './patient-order-history.component.html',
  styleUrls: ['./patient-order-history.component.scss']
})
export class PatientOrderHistoryComponent implements OnInit {
  @ViewChild('visitNumberId', { static: false })
  public visitNumberComponent: MatSelectComponent;

  @Input() data: OrdermasterModel;
  @Input() inputModuleName: string = "";
  @Input() soapNoteData: PatientConsultationSoapNotesModel;
  // @ViewChild('listTable', { static: true })
  // public tableComponent: TableComponent;
  // datasource = new MatTableDataSource<OrdermasterModel>([]);
  patienthistorydata: OrdermasterModel[] = [];
  childHistorydata: OrdermasterModel[] = [];
  Orderchildlist: displayGridData[] = [];
  visitNumberData: CommonDropdownModel[] = [];
  Radiobutton = "CurrentVisitOrders";
  visitNumberId = "";
  consultingdoctorData: CommonDropdownModel[] = [];

  labmoduleList: CommonDropdownModel[] = [];
  drugmoduleList: CommonDropdownModel[] = [];
  ConsumablemoduleList: CommonDropdownModel[] = [];

  module = [];
  historyfilterData: displayGridData[] = [];
  visitNumberRecord = [];
  moduleNameList = [];
  isDisableVisitNumber: boolean = false;

  userId: any;
  configuarationData: any;
  timeZone: any;
  timezoneData: any;
  offset: any;
  offsetMinutes: any;
  offsetHours: any;
  facilityId: any;

  formGroup = new FormGroup({
    VisitNumber: new FormControl()
  });

  constructor(
    public translationService: ResourceTranslationService,
    private patientorderService: PatientorderService,
    private sharedservice: SharedService,
    public datepipe: DatePipe,
    public common: CommonMethod
  ) { }

  async ngOnInit() {
    this.BindMasterData();

    // this.prepareDataSource();

    this.userId = this.common.getTokenValue("UserId");
    if(this.userId) {
      const response = await this.sharedservice.getSystemUserSetting(this.userId);
      if(response) {
        this.facilityId = response.facilityId;
      }
    }

    if(this.facilityId) {
      await this.timezone();
    }

    this.CreateDataSourse();
  }


  async timezone() {
    try {
      // Fetch timezone configuration based on facilityId
      if(!this.facilityId) {
        console.error("facilityId is not available");
        return; // Exit if facilityId is not available
      }
      const res = await this.sharedservice.getApplicationConfigurationList("facilityId eq " + this.facilityId, "timezoneId");
      this.configuarationData = res;

      this.timeZone = this.configuarationData.find(x => x.TimezoneId);
      if(this.timeZone) {
        this.timezoneData = await this.sharedservice.getTimeZoneData(this.timeZone.TimezoneId);
        this.offset = this.timezoneData.value.split(':');
        this.offsetHours = this.offset[0];
        this.offsetMinutes = this.offset[1];
      }

      console.log('Timezone data:', this.timezoneData);
    } catch(error) {
      console.error('Error in timezone function:', error);
    }
  }

  convertToTimeZone(utcDateTime: Date, offsetHours: number, offsetMinutes: number): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }


  public async CreateDataSourse() {
    this.historyfilterData = new Array<displayGridData>();
    this.module = [];
    this.visitNumberRecord = [];
    this.moduleNameList = [];
    var moduleIds = "";
    if(!this.patienthistorydata || this.patienthistorydata.length <= 0) {
      this.patienthistorydata = await this.patientorderService.getOrderByPatientIdVisitNumberMultiOrder(this.soapNoteData.patientId, this.soapNoteData.appointmentId);
    }
    if(this.patienthistorydata && this.patienthistorydata.length > 0) {
      moduleIds = this.patienthistorydata
        .filter(x => x.orderdetails && x.orderdetails.length > 0)  // Ensure orderdetails is not empty
        .map(x => x.orderdetails.map(m => m.moduleId))  // Map to moduleId values
        .join(',');

    }

    // if(this.patienthistorydata && this.patienthistorydata.length > 0) {
    //   moduleIds = this.patienthistorydata.map(x => x.orderdetails.map(m => m.moduleId)).join(',');
    // }
    if(moduleIds) {
      this.bindMedicationData(moduleIds).then(() => {
        for(let index = 0; index < this.patienthistorydata.length; index++) {
          for(let child = 0; child < this.patienthistorydata[index].orderdetails.length; child++) {
            const element = this.patienthistorydata[index];



            const childelement = element.orderdetails[child];
            if(this.Radiobutton == "AllVisitsOrders" || this.Radiobutton == "ActiveOrders" || element.visitNumberId == this.visitNumberId) {
              if (!this.module.includes(childelement.moduleName)) {
                this.module.push(childelement.moduleName);
              }

              if (!this.visitNumberRecord.includes(element.visitNumberId)) {
                this.visitNumberRecord.push(element.visitNumberId);
              }
              const orderdate = new Date(element.orderDate);

              if (this.isDuplicate(element, childelement)) {
                continue; // Skip if duplicate
              }


              if(childelement.moduleName == "laboratory") {
                let labordermodel = new LabordersModel();
                labordermodel = JSON.parse(childelement.otherDetail);
                element.detail = labordermodel.specialInstruction;

                const currDate = this.datepipe.transform(new Date(), this.common.inputMomentDateFormat);
                let date: any = this.datepipe.transform(new Date(orderdate.setDate(orderdate.getDate() + Number(labordermodel.durationDays))), this.common.datepipeFormat);

                const labName = this.labmoduleList.find(
                  (x) => x.id === childelement.moduleId
                );
                if(labName) {
                  element.moduleName = labName.displayName;
                }



                let objdisplay = new displayGridData();
                objdisplay.code = element.code;

                if(this.timeZone != null) {
                  const utcDateTime = new Date(element.createdAt);
                  const selectedTimeZoneDateTime = this.convertToTimeZone(utcDateTime, parseInt(this.offsetHours), parseInt(this.offsetMinutes));
                  const formattedDateTime = this.datepipe.transform(selectedTimeZoneDateTime, this.common.dateTimepipeFormat);

                  objdisplay.reqdate = formattedDateTime;
                }
                else {
                  objdisplay.reqdate = this.datepipe.transform(new Date(element.createdAt), this.common.dateTimepipeFormat);
                }
                objdisplay.moduleName = element.moduleName;
                // objdisplay.status = element.status;
                objdisplay.doctorId = element.doctorId;
                objdisplay.mainmoduleName = childelement.moduleName;
                objdisplay.visitNumberId = element.visitNumberId;
                objdisplay.sigText = '';
                objdisplay.moduleId = childelement.moduleId;
                objdisplay.otherDetail = childelement.otherDetail;

                // if (currDate <= date)
                //   objdisplay.orderStatus = "ACTIVE";
                // else
                objdisplay.orderStatus = element.orderStatus;

                const doctorName = this.consultingdoctorData.find(
                  (x) => x.id === element.doctorId
                );
                if(doctorName) {
                  objdisplay.doctorName = doctorName.displayName;
                }

                if (this.moduleNameList.filter(a => a.id == objdisplay.visitNumberId && a.moduleName === objdisplay.mainmoduleName).length <= 0) {
                  this.moduleNameList.push({ id: objdisplay.visitNumberId, moduleName: objdisplay.mainmoduleName, Status: objdisplay.orderStatus });
                }

                this.historyfilterData.push(objdisplay);
              }
              else if(childelement.moduleName == "Drugs" || childelement.moduleName == "IV Fluids") {
                let medicationordermodel = new MedicationdetailsModel();
                medicationordermodel = JSON.parse(childelement.otherDetail);
                element.detail = medicationordermodel.specialInstructions;

                const currDate = this.datepipe.transform(new Date(), this.common.inputMomentDateFormat);
                let date: any = this.datepipe.transform(new Date(orderdate.setDate(orderdate.getDate() + Number(medicationordermodel.durationDays))), this.common.inputMomentDateFormat);

                const drugName = this.drugmoduleList.find(
                  (x) => x.id === childelement.moduleId
                );
                if(drugName) {
                  element.moduleName = drugName.displayName;
                }
                let objdisplay = new displayGridData();
                objdisplay.code = element.code;
                objdisplay.moduleName = element.moduleName;

                if(this.timeZone != null) {
                  const utcDateTime = new Date(element.createdAt);
                  const selectedTimeZoneDateTime = this.convertToTimeZone(utcDateTime, parseInt(this.offsetHours), parseInt(this.offsetMinutes));
                  const formattedDateTime = this.datepipe.transform(selectedTimeZoneDateTime, this.common.dateTimepipeFormat);

                  objdisplay.reqdate = formattedDateTime;
                }
                else {
                  objdisplay.reqdate = this.datepipe.transform(new Date(element.createdAt), this.common.dateTimepipeFormat);
                }
                // objdisplay.status = element.status;
                objdisplay.doctorId = element.doctorId;
                objdisplay.mainmoduleName = childelement.moduleName;
                objdisplay.visitNumberId = element.visitNumberId;
                objdisplay.sigText = medicationordermodel.freeTextSig;
                objdisplay.moduleId = childelement.moduleId;
                objdisplay.otherDetail = childelement.otherDetail;

                // if (currDate <= date)
                //   objdisplay.orderStatus = "ACTIVE";
                // else
                objdisplay.orderStatus = element.orderStatus;

                const doctorName = this.consultingdoctorData.find(
                  (x) => x.id === element.doctorId
                );
                if(doctorName) {
                  objdisplay.doctorName = doctorName.displayName;
                }
                if (this.moduleNameList.filter(a => a.id == objdisplay.visitNumberId && a.moduleName === objdisplay.mainmoduleName).length <= 0) {
                  this.moduleNameList.push({ id: objdisplay.visitNumberId, moduleName: objdisplay.mainmoduleName, Status: objdisplay.orderStatus });
                }
                this.historyfilterData.push(objdisplay);
              }
              else if(childelement.moduleName == "Consumable") {
                let consumableOrdermodel = new ConsumableOrderModel();
                consumableOrdermodel = JSON.parse(childelement.otherDetail);
                const consumableName = this.ConsumablemoduleList.find(
                  (x) => x.id === childelement.moduleId
                );
                if(consumableName) {
                  element.moduleName = consumableName.displayName;
                }

                let objdisplay = new displayGridData();
                objdisplay.code = element.code;
                objdisplay.moduleName = element.moduleName;
                // objdisplay.status = element.status;
                objdisplay.doctorId = element.doctorId;
                objdisplay.mainmoduleName = childelement.moduleName;
                objdisplay.visitNumberId = element.visitNumberId;
                objdisplay.sigText = '';
                objdisplay.moduleId = childelement.moduleId;
                objdisplay.otherDetail = childelement.otherDetail;

                if (this.moduleNameList.filter(a => a.id == objdisplay.visitNumberId && a.moduleName === objdisplay.mainmoduleName).length <= 0) {
                  this.moduleNameList.push({ id: objdisplay.visitNumberId, moduleName: objdisplay.mainmoduleName });
                }
                // if (currDate <= date)
                //   objdisplay.status = "ACTIVE";
                // else
                objdisplay.orderStatus = element.orderStatus;

                const doctorName = this.consultingdoctorData.find(
                  (x) => x.id === element.doctorId
                );
                if(doctorName) {
                  objdisplay.doctorName = doctorName.displayName;
                }
                this.historyfilterData.push(objdisplay);
              }

              if(this.Radiobutton == "ActiveOrders") {
                this.historyfilterData = this.historyfilterData.filter(x => x.orderStatus == "ACTIVE");
                console.log("this.historyfilterData", this.historyfilterData);

                this.moduleNameList = this.moduleNameList.filter(x => x.Status == "ACTIVE");
                console.log("this.moduleNameList", this.moduleNameList);
              }
            }
          }
        }
      });

    }
  }

  public BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if ((!current.consultingdoctorData || current.consultingdoctorData.length == 0)) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.geConsultingDoctorList(),
          this.sharedservice.getConsumableFilterList("(itemtype eq 'MEDICALCONSUMABLES' or itemtype eq 'SURGICALCONSUMABLES')", "")
        ]).then(function (response: any) {
          current.consultingdoctorData = response[0];
          current.ConsumablemoduleList = response[1].value;
          resolve();
        });
      }
      else {
        resolve();
      }
    });
  }

  radioChange(val) {
    this.Radiobutton = val;
    this.visitNumberId = "";
    this.isDisableVisitNumber = false;
    if(val == "CurrentVisitOrders") {
      this.visitNumberId = this.data.visitNumberId;
      this.visitNumberComponent.selected = this.data.visitNumberId;
      this.isDisableVisitNumber = true;
    }
    if(val == "AllVisitsOrders") {
      this.visitNumberComponent.selected = "";
    }

    this.CreateDataSourse();
  }

  public onVisitNumberchange(val) {
    this.visitNumberId = val;
    if (this.visitNumberId)
      this.Radiobutton = "";
    else
      this.Radiobutton = "AllVisitsOrders";
    this.CreateDataSourse();
  }

  selectvisitNumberId(event) {
    this.visitNumberId = event;
  }
  bindMedicationData(moduleIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getDrugList("id in(" + moduleIds + ")", "id,name,displayName"),
        this.sharedservice.getInvestigationList("id in( " + moduleIds + ")", ""),
      ]).then(function (response: any) {
        current.drugmoduleList = response[0].value;
        current.labmoduleList = response[1].value;
        resolve();
      });
    });
  }

  private isDuplicate(element: OrdermasterModel, childelement: any): boolean {
    return this.historyfilterData.some(item =>
      item.code === element.code && item.moduleId === childelement.moduleId
    );
  }
}
