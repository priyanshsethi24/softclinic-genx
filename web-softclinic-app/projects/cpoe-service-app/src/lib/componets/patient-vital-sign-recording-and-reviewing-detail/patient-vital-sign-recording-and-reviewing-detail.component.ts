import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../services/shared.service';
import { PatientVitalSignRecordingAndReviewingModel, VitalSignRecordingModel } from '../../models/patient-vital-sign-recording-and-reviewing-model';
import { PatientVitalSignRecordingAndReviewingService } from '../../services/patient-vital-sign-recording-and-reviewing-service';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { VitalSignChartConfigurationService } from '../../services/vital-sign-chart-configuration-service';
import { DatePipe } from '@angular/common';
import { AddVitalComponent } from './add-vital/add-vital.component';
import { PatientregistrationService, PatientinfoSearchComponent } from 'patient-service-app';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'cpoe-patient-vital-sign-recording-and-reviewing-detail',
  templateUrl: './patient-vital-sign-recording-and-reviewing-detail.component.html',
  styleUrls: ['./patient-vital-sign-recording-and-reviewing-detail.component.scss']
})
export class PatientVitalSignRecordingAndReviewingDetailComponent implements OnInit {
  //for poup-model viewchild
  @ViewChild("content", { static: true }) content: ElementRef;
  //for child-component
  @ViewChild('AddVitalComponent', { static: false })
  public AddVitalComponent: AddVitalComponent;
  @ViewChild('patientInfoComponent', { static: false })
  public patientInfoComponent: PatientinfoSearchComponent;

  item: PatientVitalSignRecordingAndReviewingModel = new PatientVitalSignRecordingAndReviewingModel();

  Edititem: PatientVitalSignRecordingAndReviewingModel = new PatientVitalSignRecordingAndReviewingModel();
  text: string = "Patient-Vital-Sign-Recording";
  disabledpatientinfo: boolean;
  public visitNumberId: string = "";

  closeResult: string;
  modalReference: NgbModalRef;
  patientInfoDisabled: boolean;

  constructor(public sharedservice: SharedService,
    public vitalSignChartConfigurationService: VitalSignChartConfigurationService,
    public patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public modalService: NgbModal,
    private route: ActivatedRoute,
    private router: Router,
    public datepipe: DatePipe) { }
  ngOnInit() {
    this.route.params.subscribe((params) => {

      var pid = params["patientId"];
      if(pid) {
        // var appid = params["appId"];
        var crNo = params["crNo"];
        this.visitNumberId = params["visitNumberId"];
        this.item.patientId = pid;
        this.item.motherCrNo = crNo;
        this.item.visitNumberId = this.visitNumberId;
        this.patientInfoDisabled = true;
        // this.GetPatientDetail(pid);
        this.patientInfoComponent.getDataBYCrNo(this.item.motherCrNo);
        this.patientInfoComponent.onVisitNumberchange(this.item);
      }
    });
  }
  public async onVisitNumberchange(event) {
    this.clearModel();
    if(this.item.facilityId == undefined || this.item.facilityId == null) {
      const visitdata = await this.sharedservice.fetchOdataVisitEntry("refId eq " + this.item.appointmentId, "visitType,refId,patientId,facilityId");
      this.item.facilityId = visitdata.value[0]?.facilityId;
    }
    this.patientVitalSignRecordingAndReviewingService.patientId = this.item.patientId;
    this.patientVitalSignRecordingAndReviewingService.visitNumberId = this.item.visitNumberId;
    this.patientVitalSignRecordingAndReviewingService.visitTypeId = this.item.visitTypeId;
    this.patientVitalSignRecordingAndReviewingService.facilityId = this.item.facilityId;

    if(!this.item.visitNumberId) {
      this.AddVitalComponent.disable = true;
    }
    else {
      this.AddVitalComponent.disable = false;
    }
    if(this.AddVitalComponent.item.vitalSignChartId !== "00000000-0000-0000-0000-000000000000") {
      this.AddVitalComponent.selectVitalSignChart(this.AddVitalComponent.item.vitalSignChartId, undefined, undefined, this.item.visitNumberId)
    }

  }
  public changeCrNo(event: any) {
  }
  //for new patient search section method
  CallBackPatientInfo(event) {
    this.item = event;
  }
  onCancelSelect() {
    if(this.patientInfoDisabled) {
      this.router.navigate(["/cpoe/dwb-list"]);
    }
    else {
      this.router.navigate(["dashboard"]);
    }

  }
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
  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openVitalSignRecording(content, addNewNode: boolean = false) {
    if ((!this.item.patientId || !this.item.visitNumberId || !this.AddVitalComponent.item.vitalSignChartId)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("VitalSignRecording.SelectPatient")
      );
      return;
    }
    if(addNewNode) {
      this.clearModel();
    }

    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
    });
  }
  clearModel() {
    this.Edititem.id = undefined;
    this.Edititem.vitalSignChartId = "";
    this.Edititem.vitalSignChartDate = new Date();
    this.Edititem.vitalSignChartTime = "";
    this.Edititem.vitalSignRecordingDetails = new Array<VitalSignRecordingModel>();
  }
  onCloseModelPopup(event) {
    this.modalReference.close();
    this.AddVitalComponent.item.vitalSignChartId = event.vitalSignChartId;
    this.AddVitalComponent.bindData();
    // this.AddVitalComponent.selectVitalSignChart(event.vitalSignChartId);
    this.AddVitalComponent.dateChange(null);
  }

  public onEditRecord(event) {
    this.Edititem = event;
    this.openVitalSignRecording(this.content);
  }
}
