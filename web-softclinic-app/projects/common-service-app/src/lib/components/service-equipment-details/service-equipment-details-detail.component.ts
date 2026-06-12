import { Component, OnInit, Input, ViewChild } from "@angular/core";
import {
  ServiceEquipmentDetailModel,
  EquipmentType,
} from "../../models/service-equipment-detail-model";
import {
  CommonDropdownModel,
  InlineEditableTableComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { ServiceEquipmentDetailService } from "../../services/service-equipment-detail-service";
import { ActivatedRoute } from "@angular/router";
import { FacilityService } from "../../services/facility-service";
import { EquipmentMasterService } from "../../services/equipment-master-service";
import { FormGroup } from '@angular/forms';

@Component({
  selector: "cmn-service-equipment-details-detail",
  templateUrl: "./service-equipment-details-detail.component.html",
  styleUrls: ["./service-equipment-details-detail.component.scss"],
})
export class ServiceEquipmentDetailsDetailComponent implements OnInit {
  @ViewChild('serviceEquipmentDetails', { static: true })
  public serviceEquipmentDetails: InlineEditableTableComponent;
  @Input() data: ServiceEquipmentDetailModel[] = [];
  @Input()
  item: ServiceEquipmentDetailModel;
  @Input() ServiceEquipmentDetailformGroup: FormGroup;
  @Input() submitted: boolean;
  ServicefacilityNameData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  equipmentGroupData: CommonDropdownModel[] = [];

  equipmentTypeData = EquipmentType;
  equipmentTypeenumData = [];
  constructor(
    public translationService: ResourceTranslationService,
    private facilityService: FacilityService,
    private equipmentMasterService: EquipmentMasterService
  ) { this.equipmentTypeenumData = Object.keys(this.equipmentTypeData).filter(f => !isNaN(Number(f))); }

  ngOnInit() {
    this.facilityService
      .fetchOdata("", "")
      .then((response: any) => {
        this.facilityData = response.value;
      });
    this.equipmentMasterService.getequipmentmasterlist("Equipment").then((response) => {
      this.equipmentGroupData = response;
    });
    this.bindcompo();
  }
  public bindcompo() {
    this.serviceEquipmentDetails.bind(() =>
      new Promise((resolve) => {
        resolve(this.data);
      })
    );
    this.serviceEquipmentDetails.refresh();
  }

  getFacilityName(id: string) {
    // if(id === undefined) {
    //   return;
    // }
    // else {
    //   return this.facilityData.find(x => x.id === id).displayName;
    // }

    if (this.facilityData == undefined || this.facilityData == null || this.facilityData.length <= 0) { return ""; }
    return this.facilityData.find(x => x.id === id) ? this.facilityData.find(x => x.id === id).displayName : "";
  }
  geEquipmentName(id: string) {
    // if(id === undefined) {
    //   return;
    // } else {
    //   return this.equipmentGroupData.find(x => x.id === id).name;
    // }

    if (this.equipmentGroupData == undefined || this.equipmentGroupData == null || this.equipmentGroupData.length <= 0) { return ""; }
    return this.equipmentGroupData.find(x => x.id === id) ? this.equipmentGroupData.find(x => x.id === id).name : "";
  }
  getEquipmentGroupName(id: string) {
    if(id === undefined) {
      return;
    } else {
      return id;
    }


  }

  public getData() {
    return this.serviceEquipmentDetails.dataSource.data;
  }

  public setData(data) {
    this.serviceEquipmentDetails.dataSource.data = data;
  }

  public additem() {
    let item = new ServiceEquipmentDetailModel();
    item.facilityId = undefined;
    item.equipmentGroupId = undefined;
    item.equipmentType = undefined;
    this.serviceEquipmentDetails.addItem(item);
  }
  get f() {
    return this.ServiceEquipmentDetailformGroup.controls;
  }
  onStatusChange(item) {
    this.item.checked = !item.checked;
  }
}
