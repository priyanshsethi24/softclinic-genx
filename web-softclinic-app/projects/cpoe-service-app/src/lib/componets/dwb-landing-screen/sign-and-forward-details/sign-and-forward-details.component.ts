import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RejectedResponse } from 'pck-api';
import { CommonDropdownModel, CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { elementAt } from 'rxjs/operators';
import { SignAndForwardDetailsModel } from '../../../models/sign-and-forward-details-model';
import { SharedService } from '../../../services/shared.service';
import { SignAndForwardDetailsService } from '../../../services/sign-and-forward-details-service';

@Component({
  selector: 'cpoe-sign-and-forward-details',
  templateUrl: './sign-and-forward-details.component.html',
  styleUrls: ['./sign-and-forward-details.component.scss']
})
export class SignAndForwardDetailsComponent implements OnInit, OnChanges {
  item: SignAndForwardDetailsModel = new SignAndForwardDetailsModel();
  ForwardToData: CommonDropdownModel[] = [];
  ForwardForData: CommonDropdownModel[] = [];
  @Input() visitNumberId: string;
  @Input() visitTypeId: string;
  @Input() appointmentId: string;
  @Input() doctorId: string;
  @Input() patientId: string;
  @Input() patientConsultationSoapId: string;
  @Input() isVisible: boolean = true;
  @Input() isMode: boolean = false;
  @Input() facilityId: string;

  @Output() clearSeactionData = new EventEmitter();

  formGroup = new FormGroup({
    ForwardTo: new FormControl("", Validators.required),
    ForwardFor: new FormControl("", Validators.required),
    Email: new FormControl("", [Validators.required, Validators.email]),
    Message: new FormControl("", Validators.required),
    Status: new FormControl(null),
    Cc: new FormControl(null),
  });
  submitted = false;
  employeeId: string = "";

  constructor(private sharedservice: SharedService,
    private signAndForwardDetailsService: SignAndForwardDetailsService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public modalService: NgbModal,
    public commonmethod: CommonMethod) { }


  ngOnInit() {
    this.bindDropdown();
  }

  bindDropdown() {
    this.sharedservice.geConsultingDoctorList().then((response) => {
      this.ForwardToData = response;
      this.ForwardToData.forEach(element => {
        element.displayName = element.name;
      });

      this.employeeId = this.commonmethod.getTokenValue("employeeId");
      if(this.employeeId === "00000000-0000-0000-0000-000000000000") {
        this.item.forwardTo = "00000000-0000-0000-0000-000000000000";
      } else {
        const index = this.ForwardToData.findIndex(x => x.id == this.employeeId);

        if(index > -1) {
          this.ForwardToData.splice(index, 1);
        }
      }

    });
    this.signAndForwardDetailsService.fetch_Enum("ForwardFor").then((response: any) => {
      this.ForwardForData = response;
    });
  }

  forwardToSelection(event) {
    this.item.forwardTo = event;
    this.getEmail(event);
  }
  forwardForSection(event) {
    this.item.forwardFor = event;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.submitted = true;
    this.formGroup.markAllAsTouched();
    if(this.isVisible && this.patientConsultationSoapId && this.visitNumberId && this.patientId && this.appointmentId) {
      this.item.visitNumberId = this.visitNumberId;
      this.item.visitTypeId = this.visitTypeId;
      this.item.appointmentId = this.appointmentId;
      this.item.doctorId = this.doctorId;
      this.item.patientId = this.patientId;
      this.item.facilityId = this.facilityId;
      this.item.type = "SAVEANDFORWARD";
      this.item.patientConsultationSoapId = this.patientConsultationSoapId;
      if (this.patientConsultationSoapId)
        this.create();
    } else if(!this.isVisible) {
      if(!this.patientConsultationSoapId) {
        if(this.item.email && this.item.message) {
          this.clearSeactionData.emit("SINGANDSUBMIT");
        }
      }
      this.item.visitNumberId = this.visitNumberId;
      this.item.visitTypeId = this.visitTypeId;
      this.item.appointmentId = this.appointmentId;
      this.item.doctorId = this.doctorId;
      this.item.patientId = this.patientId;
      this.item.facilityId = this.facilityId;
      this.item.type = "SINGANDSUBMIT";
      this.item.forwardTo = "00000000-0000-0000-0000-000000000000";
      this.item.forwardFor = "";
      this.formGroup.controls["ForwardFor"].setErrors(null);
      this.formGroup.controls["ForwardTo"].setErrors(null);
      this.formGroup.updateValueAndValidity();
      this.item.patientConsultationSoapId = this.patientConsultationSoapId;
      if (this.patientConsultationSoapId)
        this.create();
    }
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.isVisible && !this.patientConsultationSoapId) {
      this.item.visitNumberId = this.visitNumberId;
      this.item.visitTypeId = this.visitTypeId;
      this.item.appointmentId = this.appointmentId;
      this.item.doctorId = this.doctorId;
      this.item.patientId = this.patientId;
      this.item.facilityId = this.facilityId;
      this.item.type = "SAVEANDFORWARD";
      this.clearSeactionData.emit("SAVEANDFORWARD");
    }
  }
  backToList() {
    this.item = new SignAndForwardDetailsModel();
    this.modalService.dismissAll();
  }
  onBackClick() {
    this.backToList();
  }
  create(massge?: string) {
    this.item.visitNumberId = this.visitNumberId;
    this.item.visitTypeId = this.visitTypeId;
    this.item.appointmentId = this.appointmentId;
    this.item.doctorId = this.doctorId;
    this.item.patientId = this.patientId;
    this.item.facilityId = this.facilityId;
    this.item.status = "ACTIVE";
    this.signAndForwardDetailsService.create(this.item).then(
      (response) => {
        if(!massge) {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
        }
        if (this.item.type.toLowerCase() == "SINGANDSUBMIT".toLowerCase() && this.isMode)
          this.clearSeactionData.emit("SINGANDSUBMIT");
        if (this.item.type.toLowerCase() == "SAVEANDFORWARD".toLowerCase())
          this.clearSeactionData.emit("clearCard");

        this.backToList();
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }
  ngOnChanges(changes: SimpleChanges) {
    if(changes.patientConsultationSoapId && !this.isMode && this.patientConsultationSoapId) {
      this.item.patientConsultationSoapId = changes.patientConsultationSoapId.currentValue;
      this.create("create");
    }
  }
  getEmail(id) {
    this.sharedservice.getUserByEmployeeId(id).then((response: any) => {
      if (response)
        this.item.email = response.email;
      else
        this.item.email = "";
    });
  }
}
