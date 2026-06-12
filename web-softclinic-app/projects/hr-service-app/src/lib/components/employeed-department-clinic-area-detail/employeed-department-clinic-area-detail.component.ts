import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { EmployeeDepartmentCaptureArea } from '../../models/employeed-department-capture-area';
import { CommonDropdownModel, CommonMethod, ResourceTranslationService, InlineEditableTableComponent } from 'pck-general-components';
import { EmployeeService } from '../../services/employee-service';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'hr-employeed-department-clinic-area-detail',
  templateUrl: './employeed-department-clinic-area-detail.component.html',
  styleUrls: ['./employeed-department-clinic-area-detail.component.scss']
})
export class EmployeedDepartmentClinicAreaDetailComponent implements OnInit {
  @Input() item: EmployeeDepartmentCaptureArea[];
  itemClinicArea: EmployeeDepartmentCaptureArea = new EmployeeDepartmentCaptureArea();
  facilityData: CommonDropdownModel[];
  departmentData: CommonDropdownModel[];
  departmentDataDisplay: CommonDropdownModel[];

  clinicunitData: CommonDropdownModel[];
  clinicunitDataDisplay: CommonDropdownModel[];

  cliniDisplayData: CommonDropdownModel[];
  @ViewChild('departmentClinicAreaList', { static: true })
  public departmentClinicAreaList: InlineEditableTableComponent;

  constructor(private employeeService: EmployeeService,
    public translationService: ResourceTranslationService, public common: CommonMethod,
    private sharedService: SharedService
  ) { }

  ngOnInit() {
    this.sharedService.fetchOdataFacilities("", "").then((response: any) => {
      this.facilityData = response.value;
    });
    this.sharedService.fetchOdataLocation("locationTypeId eq 'CLINIC' ", "").then((response: any) => {
      this.cliniDisplayData = response.value;
      this.sharedService.fetchOdataClinic("", "id,name,displayName,departmentId,clinicId").then((response: any) => {
        this.clinicunitData = response.value;
        this.clinicunitDataDisplay = response.value;
        response.value.forEach(element => {
          if (element.clinicId != "00000000-0000-0000-0000-000000000000") {
            var data = this.cliniDisplayData.find(x => x.id == element.clinicId).displayName;
            if(data) {
              element.displayName = data;
              element.name = data;
            }
          }
        });
      });
    });
    this.sharedService.fetchOdataDepartment("", "id,name,displayName,facilityId").then((response: any) => {
      this.departmentDataDisplay = response.value;
      this.departmentData = response.value;

    });

    this.fetchData();
  }

  public fetchData() {
    this.departmentClinicAreaList.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.item);
      })
    );
  }

  public getData() {
    const data = this.departmentClinicAreaList.dataSource.data;
    return data;
  }
  onDetailRowAdd(event) {
    if(event.facilityId === "00000000-0000-0000-0000-000000000000" && event.departmentId === "00000000-0000-0000-0000-000000000000") {
      this.departmentClinicAreaList.dataSource.data.splice(1, 0);
    }
  }
  public additem() {
    this.departmentClinicAreaList.addItem(this.itemClinicArea);
    this.itemClinicArea = new EmployeeDepartmentCaptureArea();
    this.departmentData = [];
    this.clinicunitData = [];
    // item.id = undefined;
    // item.facilityId = undefined;
    // item.departmentId = undefined;
    // item.clinicunitId = undefined;
  }

  getfacilityName(id: string) {
    if (id === undefined || this.facilityData === undefined)
      return "";
    else {
      var data = this.facilityData.find(x => x.id === id);
      if(data) {
        return data.displayName;
      } else
        return ""
    };
  }

  getdepartmentName(id: string) {
    if (id === undefined || this.departmentDataDisplay === undefined)
      return "";
    else {
      var data = this.departmentDataDisplay.find(x => x.id === id);
      if(data) {
        return data.displayName;
      } else
        return ""
    };
  }

  getclinicunitName(id: string) {
    if (id === undefined || this.clinicunitDataDisplay === undefined)
      return "";
    else {
      var data = this.clinicunitDataDisplay.find(x => x.id === id);
      if(data) {
        return data.displayName
      } else
        return ""
    };
  }

  getDertpment(facilityId) {
    this.sharedService.fetchOdataDepartment("facilityId eq " + facilityId, "id,name,displayName,facilityId").then((response: any) => {
      this.departmentData = response.value;
    });
  }

  getClinic(departmentId) {
    this.sharedService.fetchOdataClinic("departmentId eq " + departmentId, "id,name,displayName,departmentId,clinicId").then((response: any) => {
      response.value.forEach(element => {
        var data = this.cliniDisplayData.find(x => x.id == element.clinicId).displayName;
        if(data) {
          element.displayName = data;
          element.name = data;
        }
      });
      this.clinicunitData = response.value;
    });

  }

}
