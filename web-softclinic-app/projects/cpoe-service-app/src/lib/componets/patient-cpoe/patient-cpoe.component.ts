import { Component, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientregistrationService } from 'patient-service-app';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, LabordersModel, OrdermasterModel } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';
import { DatePipe } from '@angular/common';
import { PatientCpoeModel } from '../../models/patient-cpoe-model';
import { PatientorderService } from '../../services/patientorder-service';
import { MedicationdetailsModel } from '../../models/medicationdetails-model';
import { FrequencymasterService } from '../../services/frequencymaster-service';
import { Location } from '@angular/common';

@Component({
  selector: 'cpoe-patient-cpoe',
  templateUrl: './patient-cpoe.component.html',
  styleUrls: ['./patient-cpoe.component.css']
})
export class PatientCpoeComponent implements OnInit {
  @ViewChild('PharmacyItems', { static: true }) public pharmacyItemsTableComponent: InlineEditableTableComponent;
  @ViewChild('TestItems', { static: true }) public testItemsTableComponent: InlineEditableTableComponent;

  patientCpoeModel: PatientCpoeModel = new PatientCpoeModel();
  selectedtabIndex: any = 0;
  pharmacyData = new Array<any>();
  labData = new Array<LabordersModel>();
  ordermasterData: any;
  frequencyData: any[] = [];
  routeofadministrationData: any[] = [];
  serviceGroupData: any[] = [];
  drugmoduleList: CommonDropdownModel[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    public common: CommonMethod,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    private sharedservice: SharedService,
    public datepipe: DatePipe,
    public patientorderService: PatientorderService,
    private frequencyservice: FrequencymasterService,
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(async (params) => {
      this.patientCpoeModel.patientId = params["patientId"];
      this.patientCpoeModel.appointmentId = params["appointmentId"];

      this.GetPatientDetail(this.patientCpoeModel.patientId);
      this.bindPatientOrderDetails();
    });
  }

  GetPatientDetail(patientId: string) {
    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((mainResponse) => {
        if(mainResponse["patientPhotographDetail"]) {
          this.patientCpoeModel.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            mainResponse["patientPhotographDetail"].imagePath
          );
        }
        this.sharedservice
          .getPatientregistrationcrno(mainResponse["code"])
          .then((response) => {
            var timeDiff = Math.abs(
              Date.now() - new Date(response.patregi.dob).getTime()
            );
            this.patientCpoeModel.patientId = this.patientCpoeModel.patientId;
            this.patientCpoeModel.firstName = response.patregi.firstName;
            this.patientCpoeModel.lastName = response.patregi.lastName;
            if(this.patientCpoeModel.lastName == null) {
              this.patientCpoeModel.lastName = "";
            }
            this.patientCpoeModel.displayName = response.patregi.displayName;
            this.patientCpoeModel.displayCode = response.patregi.code;
            this.patientCpoeModel.dob = this.datepipe.transform(response.patregi.dob, this.common.datepipeFormat);
            this.patientCpoeModel.motherCrNo =
              this.patientCpoeModel.firstName + " " + this.patientCpoeModel.lastName;
            this.patientCpoeModel.mobileNo = response.patientContactDetail.mobileNo;
            this.patientCpoeModel.middleName = response.patregi.middleName;
            this.patientCpoeModel.ageGender = this.common.CalculateAgeGender(response.patregi.dob, response.patregi.gender);
            this.patientCpoeModel.gender = response.patregi.gender;

            if (
              response &&
              response["patientPhotographDetail"] &&
              response["patientPhotographDetail"].imagePath != null &&
              response["patientPhotographDetail"].imagePath != "" &&
              response["patientPhotographDetail"].imagePath != undefined
            )
              this.patientCpoeModel.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                response["patientPhotographDetail"].imagePath
              );
            else if (this.patientCpoeModel.gender == "Female")
              this.patientCpoeModel.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                "./assets/images/avatars/female-shape.png"
              );
            else
              this.patientCpoeModel.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                "./assets/images/avatars/man-shape.png"
              );

            this.common
              .generateAddressFromObject(response["patientContactDetail"])
              .then((add) => {
                this.patientCpoeModel.address = add;
              });
          });
      });
  }

  bindPatientOrderDetails() {
    if(this.patientCpoeModel.patientId && this.patientCpoeModel.appointmentId) {
      this.sharedservice
        .getOrderByPatientIdVisitNumberMultiOrders(
          this.patientCpoeModel.patientId,
          this.patientCpoeModel.appointmentId
        )
        .then((response) => {
          this.ordermasterData = response;

          this.patientCpoeModel.doctorId = this.ordermasterData[0]?.doctorId;
          this.patientCpoeModel.visitNumberId = this.ordermasterData[0]?.visitNumberId;
          this.patientCpoeModel.visitTypeId = this.ordermasterData[0]?.visitTypeId;

          this.sharedservice.getReferredByList("id eq " + this.patientCpoeModel.doctorId, "").then((response) => {
            this.patientCpoeModel.doctorName = response.value[0]?.displayName;
          })

          this.prepareLabData();
          this.preparePharmacyData();
        });
    }
  }

  onTabChange(event) {
    // if(event.index == 0) {
    //   this.prepareLabData();
    // }
    // else 
    // if(event.index == 1) {
    //   this.preparePharmacyData();
    // }
  }

  prepareLabData() {
    let allLabData: any[] = [];

    this.ordermasterData.forEach(order => {
      let labDetails = order.orderdetails.filter(x => x.moduleName == "laboratory");
      let parsedLabs = labDetails.map(x => JSON.parse(x.otherDetail));
      allLabData.push(...parsedLabs);
    });
    this.labData = allLabData;

    this.BindMasterForLab().then(() => {
      this.labData.forEach((element: any) => {
        element.startDate = this.datepipe.transform(element.startDateAndTime, this.common.datepipeFormat);
        element.startTime = this.datepipe.transform(element.startDateAndTime, this.common.timeFormat);
        element.serviceGroup = this.serviceGroupData.find(x => x.id == element.serviceGroupId)?.displayName;
      });

      this.testItemsTableComponent.dataSource.data = this.labData;
    });
  }

  preparePharmacyData() {
    let allPharmacyData: any[] = [];

    this.ordermasterData.forEach(order => {
      let drugDetails = order.orderdetails.filter(x => x.moduleName == "Drugs");
      let parsedDrugs = drugDetails.map(x => {
        let detail = JSON.parse(x.otherDetail);
        detail.orderCode = order.code; // Yahan set kiya order ka code
        detail.moduleId = x.moduleId; // Yahan set kiya order ka code
        return detail;
      });
      allPharmacyData.push(...parsedDrugs);
    });

    this.pharmacyData = allPharmacyData;
    var moduleIds = this.pharmacyData.map(k => k.moduleId);

    this.BindMasterForPharmacy(moduleIds).then(() => {
      this.pharmacyData.forEach((element: any) => {
        element.startDate = this.datepipe.transform(element.startDateAndTime, this.common.datepipeFormat);
        element.startTime = this.datepipe.transform(element.startDateAndTime, this.common.timeFormat);
        let endDate = this.addDays(element.startDateAndTime, element.durationDays);
        element.endDate = this.datepipe.transform(endDate, this.common.datepipeFormat);
        element.endTime = element.startTime;
        element.frequencyDisplay = this.frequencyData.find(x => x.id == element.frequency)?.frequencySynonymName;
        element.routeOfAdminDisplay = this.routeofadministrationData.find(x => x.id == element.routeOfAdministration)?.displayName;

        const drugName = this.drugmoduleList.find(
          (x) => x.id === element.moduleId
        );
        if(drugName) {
          element.moduleName = drugName.name;
        }
      });

      this.pharmacyItemsTableComponent.dataSource.data = this.pharmacyData;
    });
  }

  addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  private BindMasterForPharmacy(moduleIds): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if(!current.routeofadministrationData ||
        current.routeofadministrationData.length == 0 ||
        !current.frequencyData ||
        current.frequencyData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.frequencyservice.fetchOdata("", "id,name,displayname,value,frequencySynonymName"),
          this.sharedservice.getRouteOfAdministratorList("", "displayName,name,id"),
          this.sharedservice.getDrugList("id in(" + moduleIds + ")", "id,name,displayName")
        ]).then(function (response: any) {
          current.frequencyData = response[0].value;
          current.routeofadministrationData = response[1].value;
          current.drugmoduleList = response[2].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  private BindMasterForLab(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if(!current.serviceGroupData ||
        current.serviceGroupData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getServicesList("type eq 'servicegroup'", "")
        ]).then(function (response: any) {
          current.serviceGroupData = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  onClose() {
    this.location.back();
  }

  onMedicationClick() {
    this.router.navigate(["pharmacy/requisitions"]);
  }

  onOrderInvestigationClick() {
    this.router.navigate(["laboratory/labrequisitions"]);
  }

  onMedicalRecordClick() {
    this.router.navigate(["/cpoe/patient-soap-notes",
      this.patientCpoeModel.appointmentId, this.patientCpoeModel.patientId,
      this.patientCpoeModel.displayCode, this.patientCpoeModel.visitNumberId, true,
      this.patientCpoeModel.doctorId, this.patientCpoeModel.visitTypeId]);
  }
}
