import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { EmployeeServiceGroupAndActivity, RestrictionLevel } from '../../models/employee-service-group-activity';
import { CommonDropdownModel, CommonMethod, ResourceTranslationService, InlineEditableTableComponent } from 'pck-general-components';
import { EmployeeService } from '../../services/employee-service';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'hr-employee-service-group-activity-detail',
  templateUrl: './employee-service-group-activity-detail.component.html',
  styleUrls: ['./employee-service-group-activity-detail.component.scss']
})
export class EmployeeServiceGroupActivityDetailComponent implements OnInit {
  @Input() item: EmployeeServiceGroupAndActivity[];
  itemService: EmployeeServiceGroupAndActivity = new EmployeeServiceGroupAndActivity();
  facilityData: CommonDropdownModel[];
  serviceGroupData: CommonDropdownModel[];
  serviceData: CommonDropdownModel[];
  serviceDataAll: CommonDropdownModel[];
  service: CommonDropdownModel[];
  //IsServiceGroup: boolean = true;
  restrictionLevel = RestrictionLevel;
  restrictionLevelData = [];
  @ViewChild('departmentServiceGroupList', { static: true })
  public departmentServiceGroupList: InlineEditableTableComponent;
  IsServiceGroupVisible: boolean = true;
  DefaultUOMValue: any;


  constructor(private employeeService: EmployeeService,
    public translationService: ResourceTranslationService, public common: CommonMethod,
    private sharedService: SharedService
  ) {
    this.restrictionLevelData = Object.keys(this.restrictionLevel).filter(f => !isNaN(Number(f)));
  }

  ////
  ngOnInit() {
    this.sharedService.fetchOdataFacilities("", "").then((response: any) => {
      this.facilityData = response.value;
    });
    this.sharedService.fetchOdataService("type eq 'servicegroup'", "").then((response: any) => {
      this.serviceGroupData = response.value;

    });
    this.sharedService.fetchOdataService("type eq 'service'", "").then((response: any) => {
      this.service = response.value;
    });
    this.sharedService.fetchOdataService("type eq 'service'", "serviceSynonymName,id,name,displayName").then((response: any) => {
      this.serviceDataAll = response.value;
      //  this.serviceData = response.value;
      response.value.forEach(element => {
        element.name = element.serviceSynonymName;
        element.displayName = element.serviceSynonymName;
      });
      this.serviceData = response.value;
    });
    this.fetchData();

  }

  public fetchData() {
    this.departmentServiceGroupList.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.item);
      })
    );

  }
  public getData() {
    const data = this.departmentServiceGroupList.dataSource.data;
    return data;
  }

  // radioChange(val) {
  //   if(val === "servicegrouplevel") {
  //     this.IsServiceGroup = true;

  //   } else {
  //     this.IsServiceGroup = false;
  //   }
  // }

  additem() {
    this.itemService.restrictionLevel = "ServiceGroup";
    this.changelevel(this.itemService.restrictionLevel);
    this.departmentServiceGroupList.addItem(this.itemService);
    this.itemService = new EmployeeServiceGroupAndActivity();
  }

  getfacilityName(id: string) {
    if (id === undefined || this.facilityData === undefined)
      return "";
    else
      var facilityDisplayName = this.facilityData.find(x => x.id === id);
    if(facilityDisplayName) {
      return facilityDisplayName.displayName;
    }
    else {
      return ""
    }

  }

  getrestrictionLevel(id: string) {
    return id;
  }

  getserviceGroupName(id: string) {
    if (id === undefined || this.serviceDataAll === undefined)
      return "";
    else
      var serviceGname = this.serviceDataAll.find(x => x.id === id);
    if(serviceGname) {
      return serviceGname.displayName;
    } else {
      return "";
    }
  }

  getserviceName(id: string) {
    if (id === undefined || this.serviceData === undefined)
      return "";
    else
      var serviceDisplayName = this.serviceData.find(x => x.id === id);
    if(serviceDisplayName) {
      return serviceDisplayName.displayName;
    } else {
      return "";
    }

  }

  changelevel(event: any) {
    if(event.value === this.restrictionLevel[0]) {
      this.serviceData = this.serviceGroupData;
    } else if(event.value === this.restrictionLevel[1]) {
      this.serviceData = this.service;
    }
  }
}
