import { Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationService, MaskDateInputComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { RatePlanDefinitionModel, RateplanDetails } from '../../../models/reteplan-definition-model';
import { RatePlanService } from '../../../services/rateplan.service';
import { RejectedResponse } from 'pck-api';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedService } from '../../../services/shared.service';
import moment from 'moment';
import { StandardServicedetailsComponent } from './standard-servicedetails/standard-servicedetails.component';

@Component({
  selector: 'ins-rateplan-definition',
  templateUrl: './rateplan-definition.component.html',
  styleUrls: ['./rateplan-definition.component.scss']
})
export class RateplanDefinitionComponent implements OnInit {

  @ViewChild('dateControlstartDate', { static: false }) dateControlstartDate: MaskDateInputComponent;
  @ViewChild('dateControlendDate', { static: false }) dateControlendDate: MaskDateInputComponent;
  @ViewChild('dateControlcreatedDate', { static: false }) dateControlcreatedDate: MaskDateInputComponent;
  @ViewChild("facility", { static: true }) public facilitySelect: MatSelectComponent;
  @ViewChild(StandardServicedetailsComponent) stdServiceDetailsComponent;
  selectedtabIndex: any = 0;
  searchCriteria: string;
  serviceDetails: string;
  AuditInformation: string;
  itemRatePlan: RatePlanDefinitionModel;
  searchcriteriaformGroup: FormGroup;
  serviceDetailsformGroup: FormGroup;
  BillingClassDetailsformGroup: FormGroup;
  setclasstariffs: boolean;
  submitted: boolean;
  module: string = "RATEPLAN";
  rateplandefinitionformGroup = new FormGroup({
    Code: new FormControl('', Validators.required),
    Name: new FormControl('', Validators.required),
    startDate: new FormControl('', Validators.required),
    endDate: new FormControl('', Validators.required),
    facility: new FormControl('', Validators.required),
    createdDate: new FormControl(null),
    Status: new FormControl(null),
  });

  constructor(public translationService: ResourceTranslationService,
    public ratplanService: RatePlanService,
    private formValidationService: FormValidationService,
    private router: Router,
    private route: ActivatedRoute,
    public sharedService: SharedService) {
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save();
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.backToList();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.backToList();
    }
  }

  ngOnInit(): void {
    this.searchCriteria = this.translationService.translate("Insurance.SearchCriteriaPriceModificationPattern");
    this.serviceDetails = this.translationService.translate("Insurance.ServiceDetails");
    this.AuditInformation = this.translationService.translate("Insurance.RatePlanAuditInformation");
    this.getFacility();
    this.route.params.subscribe((params) => {
      let id = params["id"];
      if(id) {
        this.ratplanService.getRatePlan(id).then((res: any) => {
          this.itemRatePlan = res;
          console.log(res)
          this.itemRatePlan.ratePlanDetails = res.ratePlanDetails;

        });
      }
      else {
        this.itemRatePlan = new RatePlanDefinitionModel();
        this.itemRatePlan.ratePlanDetails = new Array<RateplanDetails>()
        this.itemRatePlan.status = "Active";
        this.itemRatePlan.code = "Auto generated";
      }
    });
  }

  onStatusChange(status) {
    this.itemRatePlan.status = status;
  }

  onCodeChange(code) {
    this.itemRatePlan.code = code;
  }

  onTextValueChange(field) {
    this.itemRatePlan[field.text] = field.value;
  }

  onFacilityChange(id) {
    this.itemRatePlan.facilityId = id;
  }

  onTariffSelect(event) {
    this.setclasstariffs = event
  }

  getServiceDetails(event) {
    this.itemRatePlan.ratePlanDetails = event;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    console.log(this.itemRatePlan);
    this.rateplandefinitionformGroup.controls['Code'].setValue(this.itemRatePlan.code);
    this.rateplandefinitionformGroup.markAllAsTouched();
    this.submitted = true;
    if(this.rateplandefinitionformGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.itemRatePlan.effectiveStartDate > this.itemRatePlan.endDate) {
      this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.enddatevalidation"));
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.itemRatePlan.id) {
      this.ratplanService.update(this.itemRatePlan).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.rateplandefinitionformGroup, rejected);
        }
      );

    } else {
      this.itemRatePlan.ratePlanDetails = this.stdServiceDetailsComponent.itemRatePlan.ratePlanDetails;
      console.log(this.itemRatePlan)
      this.ratplanService.create(this.itemRatePlan).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.rateplandefinitionformGroup, rejected);
        }
      );
    }

  }

  getFacility(): Promise<void> {
    return new Promise((resolve) => {
      this.sharedService.getFacilityList("", "").then((response: any) => {
        this.facilitySelect.setDataSource(response.value);
        this.itemRatePlan.facilityId = response.value[0].id;
        resolve(response.value);
      });
    });
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'startDate') {
      this.itemRatePlan.effectiveStartDate = moment(datevalue).utc(true);
    }

    if(fieldName === 'endDate') {
      this.itemRatePlan.endDate = moment(datevalue).utc(true);
    }
  }

  close() {
    this.backToList();
  }

  backToList() {
    this.router.navigate(["insurance/rate-plans"]);
  }
}
