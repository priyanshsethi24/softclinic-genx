import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { ServicePerformingLocationModel } from "../../models/service-performing-location-model";
import { ServicePerformingLocationService } from "../../services/service-performing-location-service";
import {
  CommonDropdownModel,
  InlineEditableTableComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { DepartmentService } from "../../services/department-service";
import { FacilityService } from "../../services/facility-service";
import { ServiceCenterMasterService } from "../../services/service-center-master-service";
import { FormGroup } from '@angular/forms';
import { LocationService } from '../../services/location-service';

@Component({
  selector: "cmn-service-performing-locations-detail",
  templateUrl: "./service-performing-locations-detail.component.html",
  styleUrls: ["./service-performing-locations-detail.component.scss"],
})
export class ServicePerformingLocationsDetailComponent implements OnInit {

  @ViewChild('PerformingLocation', { static: true })
  public PerformingLocation: InlineEditableTableComponent;
  @Input() data: ServicePerformingLocationModel[] = [];
  @Input() item: ServicePerformingLocationModel;
  @Input() ServicePerformingLocationformGroup: FormGroup;
  @Input() submitted: boolean;
  ServicefacilityNameData: CommonDropdownModel[] = [];
  DepartmentData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  serviceCenterData: CommonDropdownModel[] = [];
  constructor(
    private servicePerformingLocationService: ServicePerformingLocationService,
    private route: ActivatedRoute,
    private departmentService: DepartmentService,
    private locationService: LocationService,
    public translationService: ResourceTranslationService,
    public facilityService: FacilityService,
    public serviceCenterMaster: ServiceCenterMasterService
  ) { }

  ngOnInit() {
    // this.departmentService.fetch_Enum("DepartmentType").then((response) => {
    //   this.DepartmentData = response;
    // });

    this.locationService.fetchOdata("(locationtypeId eq 'DEPARTMENT' or locationtypeId eq 'WARD')", "").then((response: any) => {
      this.DepartmentData = response.value;
    });


    this.facilityService
      .fetchOdata("", "")
      .then((response: any) => {
        this.facilityData = response.value;
      });
    this.locationService.fetchOdata("locationtypeid eq 'LABORETORY' or locationtypeid eq 'CLINIC'", "").then((response: any) => {
      this.serviceCenterData = response.value;
    });

    this.bindcompo();
  }
  public bindcompo() {
    this.PerformingLocation.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );
    this.PerformingLocation.refresh();
  }

  getFacilityName(id: string) {
    // if(id === undefined) {
    //   return;
    // } else {
    //   return this.facilityData.find(x => x.id === id).displayName;
    // }
    if (this.facilityData == undefined || this.facilityData == null || this.facilityData.length <= 0) { return ""; }
    return this.facilityData.find(x => x.id === id) ? this.facilityData.find(x => x.id === id).displayName : "";
  }
  getDepartmentName(id: string) {
    // if(id === undefined) {
    //   return;
    // } else {
    //   return this.DepartmentData.find(x => x.id === id).displayName;
    // }
    // }
    if (this.DepartmentData == undefined || this.DepartmentData == null || this.DepartmentData.length <= 0) { return ""; }
    return this.DepartmentData.find(x => x.id === id) ? this.DepartmentData.find(x => x.id === id).displayName : "";
  }
  getserviceCenterName(id: string) {
    // if(id === undefined) {
    //   return;
    // } else {
    //   return this.serviceCenterData.find(x => x.id === id).displayName;
    // }

    // }
    if (this.serviceCenterData == undefined || this.serviceCenterData == null || this.serviceCenterData.length <= 0) { return ""; }
    return this.serviceCenterData.find(x => x.id === id) ? this.serviceCenterData.find(x => x.id === id).displayName : "";
  }

  public getData() {
    return this.PerformingLocation.dataSource.data;
  }

  public setData(data) {
    this.PerformingLocation.dataSource.data = data;
  }


  public additem() {
    let item = new ServicePerformingLocationModel();
    item.facilityId = undefined;
    item.departmentId = undefined;
    item.serviceCenterId = undefined;
    item.isActive = false;
    this.PerformingLocation.addItem(item);
  }
  get f() {
    return this.ServicePerformingLocationformGroup.controls;
  }
  onStatusChange(item) {
    this.item.checked = !item.checked;
  }
}
