import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { AdmissionConsultantModel } from '../../../models/directadmission-model';
import { DirectAdmissionService } from '../../../services/directadmission-service';
import { SharedService } from '../../../services/SharedService';

@Component({
  selector: 'ipd-admission-consultant',
  templateUrl: './admission-consultant.component.html',
  styleUrls: ['./admission-consultant.component.scss']
})
export class AdmissionConsultantComponent implements OnInit {

  @ViewChild('consultantList', { static: true }) public consultantList: InlineEditableTableComponent;
  @Input() item: AdmissionConsultantModel[];
  itemConsultant: AdmissionConsultantModel = new AdmissionConsultantModel();
  @ViewChild('Doctor') public doctorDataComponent: MatSelectComponent;


  doctorData: any;
  facilityData: CommonDropdownModel[] = [];
  departmentData: CommonDropdownModel[] = [];
  roleData: CommonDropdownModel[] = [];
  specialityData: CommonDropdownModel[] = [];
  employeeDepartData: CommonDropdownModel[] = [];

  constructor(public sharedservice: SharedService,
    public common: CommonMethod,
    private directAdmissionService: DirectAdmissionService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {

    this.sharedservice.geConsultingDoctorList().then((response: any) => {
      // this.doctorData = response;
      this.doctorDataComponent.setDataSource(response);
    });
    this.sharedservice.getfacilitylist("", "").then((response: any) => {
      this.facilityData = response.value;
    });
    this.sharedservice.getLocationList("locationTypeId eq  'DEPARTMENT'", "").then((response: any) => {
      this.departmentData = response.value;
    });

    this.directAdmissionService.fetch_Enum("DoctorTreatingRole").then((response) => {
      this.roleData = response;
    });

    this.sharedservice.fetctOdataspecialityData("", "").then((response: any) => {
      this.specialityData = response.value;
    });

    this.sharedservice.fetchOdataDepartment("", "").then((response: any) => {
      this.employeeDepartData = response.value;
    });

    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.consultantList.bind(() => new Promise((resolve) => {
      this.BindMasterData().then(() => {
        this.item.forEach((element: AdmissionConsultantModel) => {
          const relationinfo = this.doctorData.find((x) => x.id === element.consultantId);
          if(relationinfo) {
            element.consultantName = relationinfo.displayName;
          }
        });
      });
      resolve(this.item);
    }
    ));
    this.consultantList.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.geConsultingDoctorList()
      ]).then(function (response: any) {
        current.doctorData = response[0];
        resolve();
      });
    });
  }

  public additem() {
    this.consultantList.addItem(this.itemConsultant);
    this.itemConsultant = new AdmissionConsultantModel();
    //this.departmentData = [];
    //this.clinicunitData = [];

    // item.id = undefined;
    // item.facilityId = undefined;
    // item.departmentId = undefined;
    // item.clinicunitId = undefined;*/
  }

  onDetailRowAdd(event) {
    /*if(event.facilityId === "00000000-0000-0000-0000-000000000000" && event.departmentId === "00000000-0000-0000-0000-000000000000") {
      this.departmentClinicAreaList.dataSource.data.splice(1, 0);
    }*/
  }

  getDoctorData(row: any) {
    var data = this.doctorData.find(x => x.id === row.consultantId);
    return data.displayName;
  }

  getConsultantName(id: string) {
    if (id === undefined || this.doctorData === undefined)
      return "";
    else {
      var data = this.doctorData.find(x => x.id === id);
      if(data) {
        return data.displayName;
      } else
        return ""
    };
  }

  getRole(roleId) {
    var data = this.roleData.find(x => x.id === roleId);
    return data.displayName;
  }

  getRoleName(id: string) {
    if (id === undefined || this.roleData === undefined)
      return "";
    else {
      var data = this.roleData.find(x => x.id === id);
      if(data) {
        return data.displayName;
      } else
        return ""
    };
  }

  public getData() {
    const data = this.consultantList.dataSource.data;
    return data;
  }

  bindDoctorData(row: any): Promise<void> {
    return new Promise((resolve) => {
      if(row.consultantId) {
        this.sharedservice.getEmployee(row.consultantId).then(
          (response) => {

            const specialityinfo = this.specialityData.find(
              (x) => x.id === response.employeeProfessionalDetail.specialityId
            );
            if(specialityinfo) {
              row.speciality = specialityinfo.displayName;
            }

            row.departmentName = '';
            if(response.employeeDepartmentCaptureArea.length > 0) {
              response.employeeDepartmentCaptureArea.forEach(element => {
                const deparmentmentinfo = this.employeeDepartData.find(
                  (x) => x.id === element.departmentId
                );
                if(deparmentmentinfo) {
                  row.departmentName += deparmentmentinfo.displayName + ', ';
                }
              });
              row.departmentName = row.departmentName.slice(0, -2);
            }

            var data = this.doctorData.find(x => x.id === row.consultantId);
            return data.displayName;
          });
      }
    });
  }

}
