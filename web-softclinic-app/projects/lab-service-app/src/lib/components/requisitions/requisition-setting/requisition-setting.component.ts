import {
  Component, OnInit, Input, ElementRef, ViewChild,
} from "@angular/core";
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from "pck-general-components";
import { NgbModal, ModalDismissReasons, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { SharedService } from '../../../services/shared.service';
import { LocationService } from 'common-service-app';
import { Patientinsurancedetail, PatientinsurancedetailModel, PatientpersonalidentificationdetailsModel, RequisitionsModel } from '../../../models/requisitions-model';
import { PatregiModel } from '../../../models/patregi-model';
import { InvestigationService } from '../../../services/investigation-service';
import { ErrorResponse } from 'pck-api';

@Component({
  selector: 'lab-requisition-setting',
  templateUrl: './requisition-setting.component.html',
  styleUrls: ['./requisition-setting.component.css']
})
export class RequisitionSettingComponent implements OnInit {
  @ViewChild('stateTable', { static: true })
  public tableComponent: InlineEditableTableComponent;

  @ViewChild('listTable', { static: true })
  public EligibilitytableComponent: InlineEditableTableComponent;

  @ViewChild("content", { static: true }) content: ElementRef;

  @Input() item: RequisitionsModel = new RequisitionsModel;
  @Input() submitted: boolean;
  @Input() labrequisitionsetting: FormGroup;

  public ReferredByName: string;
  closeResult: string;

  personalIdentificationform = new FormGroup({
    IdentificationTypeId: new FormControl("", Validators.required),
    IdentificationNo: new FormControl("", Validators.required)
  });
  public errors: ErrorResponse[] = [];

  referredToData: CommonDropdownModel[] = [];
  referredByData: CommonDropdownModel[] = [];
  locationDataList: CommonDropdownModel[] = [];
  modalReference: NgbModalRef;
  SampleCollectCheck: boolean = true;

  IdentificationTypeData: CommonDropdownModel[] = [];

  PatientDetailslable: string;
  OtherDetaillable: string;
  Eligibilitylable: string;
  VitalsAllergylable: string;
  DocumentUploadlable: string;
  OrganisationData: any;
  patInsuraceData: any;
  patientid: string;
  // itemlist: AdmissionEligibilityModel = new AdmissionEligibilityModel();
  itemlist: Patientinsurancedetail = new Patientinsurancedetail();
  chkhome: boolean = false;
  responseForpatinetIdentification: any;
  patientEligibility: any;

  constructor(private modalService: NgbModal,
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private locationService: LocationService,
    private investigationService: InvestigationService,
  ) {
    this.investigationService.patinetIdentification.subscribe((response: any) => {
      this.responseForpatinetIdentification = response.patientPersonalIdentificationDetails;
      this.bindcompo();

      this.investigationService.patientEligibility.subscribe((res: any) => {
        this.patientEligibility = res.patientInsuranceDetail;
        this.bindEligibilityTable();
      })
    })
  }

  ngOnInit() {
    this.bindcompo();
    this.bindEligibilityTable();
    this.PatientDetailslable = this.translationService.translate("AppointmentList.PatientDetails");
    this.OtherDetaillable = this.translationService.translate("AppointmentCalendar.OtherDetailPersonalIdentity");
    this.Eligibilitylable = this.translationService.translate("Serviceslist.Eligibility");
    this.VitalsAllergylable = this.translationService.translate("Serviceslist.VitalsAllergy");
    this.DocumentUploadlable = this.translationService.translate("Serviceslist.DocumentUpload");

    this.item.sampleCollect = false;
    this.item.reportWhatsapp = false;
    this.item.reportEmail = true;
    this.item.reportPrint = true;

    this.sharedService
      .getReferralss("", "")
      .then((response: any) => {
        this.referredByData = response.value;
        this.referredByData.forEach(element => {
          element.displayName = element.name;
        });
      });

    this.sharedService.getdoctorlist().then((response) => {
      this.referredToData = response;
      this.referredByData = this.referredByData.concat(this.referredToData);
    });

    this.locationService.fetchOdata("locationtypeid eq 'SAMPLELOCATION'", "").then((response: any) => {
      this.locationDataList = response.value;
    });
    this.SampleCollectCheck = this.item.sampleCollect;

    this.sharedService.getIdentificationType("", "").then((response: any) => {
      this.IdentificationTypeData = response.value;

    });

    this.sharedService.getorganizations("", "").then((response: any) => {
      this.OrganisationData = response.value;
    });

    this.onEligibilityTypeChange(this.itemlist)
  }

  onEligibilityTypeChange(item) {
    this.item.eligibilityType = parseInt(item.value);
    if(this.item.eligibilityType === 1) {
      this.item.organisationId = '00000000-0000-0000-0000-000000000000';
      this.item.organizationName = 'Self';
      this.item.patregiDetails.organisationId = '00000000-0000-0000-0000-000000000000'
      this.item.patregiDetails.organizationName = 'Self';
      // this.itemlist.active = 'InActive'
    }
  }

  onRadioChange(row, value) {
    row.active = value;
    // this.itemlist.organisationId = row.organizationName;
    // this.itemlist.organisationName = row.orgName;
    this.item.organisationId = row.organizationName;
    this.item.organizationName = row.eligibilityName;
    this.item.patregiDetails.organisationId = row.organizationName;
    this.item.patregiDetails.organizationName = row.eligibilityName;
    // this.patientEligibility.organizationName = row.organizationName;
    // this.patientEligibility.eligibilityName = row.eligibilityName;
  }

  bindEligibilityTable() {
    this.EligibilitytableComponent.bind(() =>
      new Promise((resolve, reject) => {
        console.log(this.item);
        // this.sharedService.getPatientregistration(this.patientEligibility.patientId).then((response: any) => {
        //   const pardata = response.patientInsuranceDetail.filter((x) => x.status == 'Active');
        //   if(pardata) {
        //     this.patInsuraceData = pardata;
        //   }
        //   if(this.patInsuraceData) {
        //     this.patInsuraceData.forEach((element) => {
        //       const OrganisationName = this.OrganisationData.find((x) => x.id === element.organizationName);
        //       if(OrganisationName) {
        //         element.orgName = OrganisationName.displayName;
        //       }
        //     });
        //   }

        if(this.patientEligibility) {
          this.patInsuraceData = this.patientEligibility.filter((x) => x.status == 'Active');
          console.log(this.patInsuraceData);
          this.item.patientInsuranceDetail = this.patientEligibility;
        }
        resolve(this.patInsuraceData);
      })
    );
    this.EligibilitytableComponent.refresh();
  }

  // getAdmEligibilityData() {
  //   this.itemlist.organisationId = this.item.organisationId;
  //   this.itemlist.organisationName = this.item.organizationName;
  // }

  // private BindMasterData(): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     Promise.all<CommonDropdownModel[]>([
  //       this.sharedService.getorganizations("", ""),
  //     ]).then(function (response: any) {
  //       current.OrganisationData = response[0].value;
  //       resolve();
  //     });
  //   });
  // }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  openLarge(content) {
    this.modalReference = this.modalService.open(content, {
      size: "lg",
      windowClass: 'appointment-custom', centered: true
    });
  }

  onReferralSave(referredName) {
    //this.modalService.dismissAll();
    this.sharedService
      .getReferralss("", "")
      .then((response: any) => {
        this.referredByData = response.value;
        this.item.referredBy = referredName.id;
      });
    this.modalReference.close();
  }

  onCancel(event) {
    this.modalReference.close();
    //this.modalService.dismissAll();
  }

  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  getReferredByName(): string {
    return this.ReferredByName;
  }

  public addCustomUser(name: string) {
    this.ReferredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen"
    ) as HTMLElement;
    element.click();
  }

  onDateChange(field) {
    this.item.collectionDate = field;
  }

  onTimeValueChange(field) {
    this.item.collectionTime = field.value;
  }

  oneferredBySelection(event) {
    this.item.referredBy = event;
  }
  onLocationSelection(event) {
    this.item.reportcollectionCentre = event;
  }

  onTextValueChange(field) {
    this.item.collectionAddress = field.value;
  }

  onremarkstextAreaValueChange(field) {
    this.item.remarks = field.value;
  }

  checkSampleCollect(item, field) {
    if(field == "sampleCollect") {
      this.item.sampleCollect = !this.item.sampleCollect;
      this.SampleCollectCheck = !this.item.sampleCollect;
      //this.item.CollectionAddress = this.item.CollectionAddress;
      this.ConditionalValidation4();
    }
    else if(field == "quickReport") {
      this.item.quickReport = !this.item.quickReport;
    }
  }

  ConditionalValidation4() {
    if(this.SampleCollectCheck == false) {
      //disabled
      this.labrequisitionsetting.get("CollectionDate").setValidators([Validators.required]);
      this.labrequisitionsetting.get("CollectionTime").setValidators([Validators.required]);
      this.chkhome = true;
      this.item.patregiDetails.reportcollectionCentre = "";
    } else if(this.SampleCollectCheck == true) {
      //enabled
      this.labrequisitionsetting.get("CollectionDate").setValidators(null);
      this.labrequisitionsetting.get("CollectionTime").setValidators(null);
      this.chkhome = false;
    }
    this.labrequisitionsetting.get("CollectionDate").updateValueAndValidity();
    this.labrequisitionsetting.get("CollectionTime").updateValueAndValidity();
    this.labrequisitionsetting.updateValueAndValidity();
  }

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

  checkPatient(event) {
    this.item.patregiDetails = new PatregiModel();
    this.item.patientId = event.patientId;
    this.labrequisitionsetting['patientDetails'].updateValueAndValidity();
  }

  additem() {
    let itemPersonalIdentification = new PatientpersonalidentificationdetailsModel();
    itemPersonalIdentification.id = undefined;
    itemPersonalIdentification.patientId = undefined;
    itemPersonalIdentification.srNo = 0;
    itemPersonalIdentification.identificationTypeId = undefined;
    itemPersonalIdentification.identificationType = "";
    itemPersonalIdentification.identificationNo = "";
    itemPersonalIdentification.validTill = new Date();
    this.tableComponent.addItem(itemPersonalIdentification);
    itemPersonalIdentification.srNo = this.getSRNumber();
  }

  getIdentificationtypeName(id: string) {
    const itemPersonalIdentification = this.IdentificationTypeData.find(x => x.id === id);
    if (itemPersonalIdentification) return itemPersonalIdentification.displayName;
  }

  getSRNumber() {
    let TableRecord = this.tableComponent.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srNo; }));
    }
    return srno + 1;
  }

  public bindcompo() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.responseForpatinetIdentification.sort((n1, n2) => {
          if(n1.srNo > n2.srNo) {
            return 1;
          }
          if(n1.srNo < n2.srNo) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );
    this.tableComponent.validateRow = ((row: PatientpersonalidentificationdetailsModel) => {
      var existingType = this.tableComponent.dataSource.data.filter((x) => x.identificationTypeId === row.identificationTypeId);
      if(existingType.length > 1) {
        return 'Selected Identification Type already added.';
      }
      return;
    });
    this.tableComponent.refresh();
  }
  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  public getData() {
    return this.tableComponent.dataSource.data;
  }
}
