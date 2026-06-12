import { Component, OnInit, Input, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { FacilityContactPersonDetailsService } from "../../../services/facility-contact-person-details";
import { ActivatedRoute } from "@angular/router";
import { FacilityContactPersonDetailModel } from "../../../models/facility-contact-person-detail-model";
import { FormGroup } from '@angular/forms';
import { DesignationMasterService } from '../../../services/designation-master-service';
import { SharedService } from '../../../services/shared.service';
import { FacilityService } from '../../../services/facility-service';

@Component({
  selector: "cmn-facility-contact-person-details",
  templateUrl: "./facility-contact-person-details.component.html",
  styleUrls: ["./facility-contact-person-details.component.css"],
})
export class FacilityContactPersonDetailsComponent implements OnInit {
  @ViewChild('InchargeDesTypeList', { static: false })
  public InchargeDesTypeListComponent: MatSelectComponent;
  @Input()
  item: FacilityContactPersonDetailModel;
  @Input()
  submitted: boolean;
  @Input() facilityContactDetailformGroup: FormGroup;
  InchargeDesTypeData: CommonDropdownModel[] = [];
  inchargeDesignationId: string;
  constructor(
    public translationService: ResourceTranslationService,
    private facilityService: FacilityService,
    private designationMasterService: DesignationMasterService,
    private sharedService: SharedService
  ) { }

  ngOnInit() {
    // this.designationMasterService.fetchOdata("", "").then((response: any) => {
    //   this.InchargeDesTypeData = response.value;
    // });
    this.sharedService.getdesigationList("", "").then((response: any) => {
      // this.InchargeDesTypeData = response.value;
      this.InchargeDesTypeListComponent.setDataSource(response.value);
    });
  }
  get f() {
    return this.facilityContactDetailformGroup.controls;
  }
  onInchargeDesTypeSelection(event) {
    this.item.inChargeDesignationId = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
