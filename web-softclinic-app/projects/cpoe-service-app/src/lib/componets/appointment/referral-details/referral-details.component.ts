import { AfterViewInit, Component, ElementRef, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ImageItem } from 'patient-service-app';
import { CommonDropdownModel, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { ReferralDetailsModel } from '../../../models/referral-details-model';
import { AppointmentDetailService } from '../../../services/appointment-detail-service';
import { SharedService } from '../../../services/shared.service';
import { NgbModal, ModalDismissReasons, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: 'psa-referral-details',
  templateUrl: './referral-details.component.html',
  styleUrls: ['./referral-details.component.scss']
})
export class ReferralDetailsComponent implements OnInit {
  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;

  @Input() ReferralDetailformGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() item: ReferralDetailsModel;

  CountryData: CommonDropdownModel[] = [];
  StateData: CommonDropdownModel[] = [];
  CityData: CommonDropdownModel[] = [];
  ReferredByDoctorNameData: CommonDropdownModel[] = [];
  ReferredByHospitalNameData: CommonDropdownModel[] = [];
  ReferredByOtherNameData: CommonDropdownModel[] = [];

  ReferredBData: CommonDropdownModel[] = [];
  modalReference: NgbModalRef;

  imageList: Array<ImageItem>;
  imageItem: ImageItem = new ImageItem();
  disable: boolean = false; // Corrected variable name

  closeResult: string;
  ReferredByName: string;
  ReferredBy: string;
  referredByData: CommonDropdownModel[] = [];

  constructor(public translationService: ResourceTranslationService,
    private modalService: NgbModal,
    private sharedservice: SharedService,
    private formValidationService: FormValidationService) { }

  ngOnInit() {
    this.sharedservice.getReferralss("", "name,displayName,id,referredBy")
      .then((response: any) => {
        this.ReferredByDoctorNameData = response.value.filter(item => item.referredBy === "ReferredbyDoctor");
        this.ReferredByHospitalNameData = response.value.filter(item => item.referredBy === "ReferredbyHospital");
        this.ReferredByOtherNameData = response.value.filter(item => item.referredBy === "ReferredbyOther");

        // Initialize ReferredBData based on default selection (Hospital, Doctor, or Other)
        this.setReferredBData(this.item.referredFrom);
      });

    this.sharedservice.getCountryList("", "").then((response: any) => {
      this.CountryData = response.value;
    });

    if (this.ReferralDetailformGroup.status.toLowerCase() === "disabled") {
      this.sharedservice.getStateList("", "")
        .then((response: any) => {
          this.StateData = response.value;
        });
      this.sharedservice.getStatetViseCityList("", "")
        .then((response: any) => {
          this.CityData = response.value;
        });
      this.disable = true;
    }
  }

  public onCountrySelectedChange(event) {
    this.item.countryId = event;
    this.sharedservice.getStateList("CountryID eq " + event, "")
      .then((response: any) => {
        this.StateData = response.value;
      });
  }

  public onStateViseCitySelectedChange(event) {
    this.item.stateId = event;
    this.sharedservice.getStatetViseCityList("stateId eq " + event, "")
      .then((response: any) => {
        this.CityData = response.value;
      });
  }

  get f() {
    return this.ReferralDetailformGroup.controls;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onAppointmentTypeChange(item) {
    this.item.appointmentType = parseInt(item);
  }

  onReferredFromChange(item) {
    this.setReferredBData(item.value);
    this.item.referredFrom = parseInt(item);
  }

  selectreferredByName(event) {
    this.item.referredByName = event;
  }

  selectcountryId(event) {
    this.item.countryId = event;
  }

  selectstateId(event) {
    this.item.stateId = event;
  }

  selectCityId(event) {
    this.item.cityId = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  public addCustomUser(name: string) {
    this.ReferredByName = name;
    let element: HTMLElement = document.getElementById("btnopen") as HTMLElement;
    element.click();
  }

  openfunction(modalContent) {
    this.modalReference = this.modalService.open(modalContent, { size: 'lg', windowClass: 'centre-popup-custom', centered: true });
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

  onCancel() {
    this.modalReference.close();
  }

  CallBackOnSubmit(event) {
    this.modalReference.close();
  }

  CallBackOnCancel(event) {
    this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
    this.modalReference.close();
  }

  onSave(referredName) {
    this.sharedservice.getReferralss("", "")
      .then((response: any) => {
        this.ReferredBData = response.value;
        this.item.referredByName = referredName.id;
        this.CallBackOnCancel(referredName);
      });
  }

  selectReferredBData(event) {
    this.item.referredByName = event;
  }

  private setReferredBData(referredFrom: number) {
    switch(referredFrom) {
      case 1:
        this.ReferredBData = [...this.ReferredByHospitalNameData];
        this.ReferredBy = 'ReferredbyHospital';
        break;
      case 2:
        this.ReferredBData = [...this.ReferredByDoctorNameData];
        this.ReferredBy = 'ReferredbyDoctor';
        break;
      case 3:
        this.ReferredBData = [...this.ReferredByOtherNameData];
        this.ReferredBy = 'ReferredbyOther';
        break;
      default:
        this.ReferredBData = [];
        break;
    }
  }
}
