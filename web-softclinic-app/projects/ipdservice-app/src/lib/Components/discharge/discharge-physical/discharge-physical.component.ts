import { Component, Input, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DischargePhysicalDischargeDetailModel } from '../../../models/discharge-model';
import { SharedService } from '../../../services/SharedService';

@Component({
  selector: 'ipd-discharge-physical',
  templateUrl: './discharge-physical.component.html',
  styleUrls: ['./discharge-physical.component.scss']
})
export class DischargePhysicalComponent implements OnInit {

  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;
  @Input() item: DischargePhysicalDischargeDetailModel;
  @Input() formGroup: FormGroup;
  @ViewChild('ReferredData') public ReferredDataComponent: MatSelectComponent;

  modalReference: NgbModalRef;
  ReferredBData: CommonDropdownModel[] = [];
  referredByName: string;

  constructor(private modalService: NgbModal,
    private formValidationService: FormValidationService,
    public sharedservice: SharedService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.sharedservice.getReferralss("", "name,displayName,id,referredBy").then((response: any) => {
      this.ReferredDataComponent.setDataSource(response.value);
      // this.ReferredBData = response.value;
    });
  }

  onChangeCheck(item) {
    this.item.isDischargeSummaryPrepared = !item.isDischargeSummaryPrepared;
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'folloupDate') {
      this.item.folloupDate = datevalue;
    }
  }

  openfunction(modalContent) {
    this.modalReference = this.modalService.open(modalContent, { size: 'lg', windowClass: 'centre-popup-custom', centered: true });
  }

  selectReferredBData(event) {
    this.item.referredBy = event;
  }

  OnModalContentClose() {
    this.modalReference.close("modalsection");
  }

  CallBackOnSubmit(event) {
    this.modalReference.close();
  }
  CallBackOnCancel(event) {
    this.formValidationService.showSuccessToast(
      this.translationService.translate("Common.SaveMsg")
    );
    this.modalReference.close();
  }

  onCancel() {
    this.modalReference.close();
  }

  onSave(referredName) {
    this.sharedservice.getReferralss("", "").then((response: any) => {
      this.ReferredBData = response.value;
      this.item.referredByName = referredName.id;
      this.CallBackOnCancel(referredName);
    });
  }

  public addCustomUser(name: string) {
    this.referredByName = name;
    this.item.referredByName = name;
    let element: HTMLElement = document.getElementById(
      "btnopen"
    ) as HTMLElement;
    element.click();
  }


  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

  }
}
