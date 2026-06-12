import { Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { PatientVitalSignRecordingAndReviewingService } from '../../../../services/patient-vital-sign-recording-and-reviewing-service';
import { Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
@Component({
  selector: 'cpoe-documents',
  templateUrl: './documents.component.html',
  styleUrls: ['./documents.component.scss']
})
export class DocumentsComponent implements OnInit {
  @ViewChild('Documents', { static: true }) public Documents: InlineEditableTableComponent;
  @Input() item: any;
  @Input() data: any = [];
  @Input() cancelBtn: boolean = false;
  @Output() onCancelClick = new EventEmitter();
  @ViewChild("content", { static: true }) content: ElementRef;
  hidePopup: boolean = false;
  modalReference: NgbModalRef;
  closeResult: string;
  hideTxt: boolean = true;
  selectedPatientName: string = '';
  patientName: string = '';
  patientId: string;
  visitNumberId: string;
  visitTypeId: string;
  @Output() OnSelectClick = new EventEmitter();
  constructor(public modalService: NgbModal,
    private patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    public sharedservice: SharedService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService) { }

  ngOnInit() {
    // this.bindcompo()
    this.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
    this.selectedPatientName = this.patientVitalSignRecordingAndReviewingService.code;//this.sharedservice.patientFname + ' ' + this.sharedservice.patientLname;
    this.patientName = this.patientVitalSignRecordingAndReviewingService.crNo;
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

        console.log('When user closes');
      }, () => {
      });
    }

    this.patientId = this.patientVitalSignRecordingAndReviewingService.patientId;
    this.selectedPatientName = this.patientVitalSignRecordingAndReviewingService.code;
    this.patientName = this.patientVitalSignRecordingAndReviewingService.crNo;
  }
  public hideTextArea() {
    if(this.hideTxt) {
      this.hideTxt = false;
    }
    else
      this.hideTxt = true;
  }
  public bindcompo() {
    this.Documents.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );
    this.Documents.refresh();
  }

  OnCancelClick(event) {
    this.modalReference.close();
    const filter = new Filter(1, 50);
    this.sharedservice
      .getfilemanagers(filter, event.patientId)
      .then((response) => {
        this.data = [];
        this.data = response.body;
        this.bindcompo();
      })
  }
  onCancel(event) {
    this.onCancelClick.emit(event);
  }
  OnDivClick() {
    this.OnSelectClick.emit();
  }
}
