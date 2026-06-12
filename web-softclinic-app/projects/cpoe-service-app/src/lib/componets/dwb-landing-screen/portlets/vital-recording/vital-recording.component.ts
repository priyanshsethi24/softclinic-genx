import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { CommonDropdownModel, Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { VitalSignChartConfigurationService } from '../../../../services/vital-sign-chart-configuration-service';
import { PatientVitalSignRecordingAndReviewingModel, VitalSignRecordingModel } from '../../../../models/patient-vital-sign-recording-and-reviewing-model';
import { SharedService } from '../../../../services/shared.service';
import { DatePipe } from '@angular/common';
import { PatientVitalSignRecordingAndReviewingService } from '../../../../services/patient-vital-sign-recording-and-reviewing-service';
import { AddVitalComponent } from '../../../patient-vital-sign-recording-and-reviewing-detail/add-vital/add-vital.component';
@Component({
  selector: 'cpoe-vital-recording',
  templateUrl: './vital-recording.component.html',
  styleUrls: ['./vital-recording.component.scss']
})
export class VitalRecordingComponent implements OnInit {
  @ViewChild('PatientVitalSignRecordingsComponent', { static: true }) public PatientVitalSignRecordingsComponent: InlineEditableTableComponent;
  @ViewChild('AddVitalComponent', { static: false })
  public AddVitalComponent: AddVitalComponent;

  @Input() item: PatientVitalSignRecordingAndReviewingModel = new PatientVitalSignRecordingAndReviewingModel();
  @Input() vitalSignRecordingDetails: VitalSignRecordingModel[];
  DistinctVitalName = [];
  sortData: any;
  @Input() cancelBtn: boolean = false;
  @Output() onCancelClick = new EventEmitter();
  @ViewChild("content", { static: true }) content: ElementRef;
  modalReference: NgbModalRef;
  closeResult: string;
  hideTxt: boolean = true;
  hidePopup: boolean = false;
  dropdownSettings: IDropdownSettings = {};
  showAll = true;
  ShowFilter = false;
  vitalSignPositionsnData: CommonDropdownModel[] = [];
  vitalMeasurementSiteData: CommonDropdownModel[] = [];
  vitalSourceData: CommonDropdownModel[] = [];
  vitalRhythmData: CommonDropdownModel[] = [];
  vitalVolumeData: CommonDropdownModel[] = [];
  vitalOxygenSourceData: CommonDropdownModel[] = [];
  vitalOxygenFlowRateData: CommonDropdownModel[] = [];
  vitalCharacterData: CommonDropdownModel[] = [];
  patientId: string;
  visitNumberId: string;
  visitTypeId: string;
  select: boolean = true;
  @Output() OnSelectClick = new EventEmitter();
  constructor(public modalService: NgbModal,
    public datepipe: DatePipe,
    public vitalSignChartConfigurationService: VitalSignChartConfigurationService,
    public sharedservice: SharedService,
    public translationService: ResourceTranslationService,
    public formValidationService: FormValidationService,
    private patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,) { }

  ngOnInit() {
    this.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
    this.visitNumberId = this.patientVitalSignRecordingAndReviewingService.visitNumberId;
    this.visitTypeId = this.patientVitalSignRecordingAndReviewingService.visitTypeId;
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
  crossClick() {
    this.hidePopup = false;
    this.modalReference.close();
  }
  public openContent(content, event) {
    if ((this.patientVitalSignRecordingAndReviewingService.patientId === undefined || this.patientVitalSignRecordingAndReviewingService.patientId === null) && (this.patientVitalSignRecordingAndReviewingService.visitNumberId === undefined || this.patientVitalSignRecordingAndReviewingService.visitNumberId === null)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("VitalSignRecording.SelectPatient")
      );
      return;
    }
    this.hidePopup = event;
    if(!event) {
      this.modalReference.close();
    }
    else {
      this.modalReference = this.modalService.open(content, {
        size: "xl",
        windowClass: 'modal-holder', centered: true
      });
      this.modalReference.result.then(() => {

        event = false;
        this.hidePopup = false;
        console.log('When user closes');
      }, () => {
      });
    }
  }
  public hideTextArea() {
    if(this.hideTxt) {
      this.hideTxt = false;
    }
    else
      this.hideTxt = true;
  }
  onCloseModelPopup(event) {
    this.modalReference.close();
    this.AddVitalComponent.item.vitalSignChartId = event.vitalSignChartId;
    this.AddVitalComponent.bindData();
    this.AddVitalComponent.selectVitalSignChart(event.vitalSignChartId);
  }
  onCancel(event) {
    this.onCancelClick.emit(event);
  }
  OnDivClick() {
    // this.select = false;
    this.OnSelectClick.emit();
  }
}
