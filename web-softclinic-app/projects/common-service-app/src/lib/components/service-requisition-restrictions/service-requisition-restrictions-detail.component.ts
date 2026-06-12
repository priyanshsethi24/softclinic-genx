import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { ServiceRequisitionRestrictionDetail, ServiceRequisitionRestrictionModel } from "../../models/service-requisition-restriction-model";
import { FormGroup } from "@angular/forms";
import { IDropdownSettings } from "../../models/multiselect.model";
import { CommonDropdownModel, InlineEditableTableComponent, ResourceTranslationService } from "pck-general-components";
import { DepartmentService } from "../../services/department-service";
import { FacilityService } from "../../services/facility-service";
import { CommonService } from "../../services/common-service";
import { SharedService } from '../../services/shared.service';

@Component({
  selector: "cmn-service-requisition-restrictions-detail",
  templateUrl: "./service-requisition-restrictions-detail.component.html",
  styleUrls: ["./service-requisition-restrictions-detail.component.scss"],
})
export class ServiceRequisitionRestrictionsDetailComponent implements OnInit {
  @ViewChild('requisitionRestrictions', { static: true })
  public requisitionRestrictions: InlineEditableTableComponent;
  @Input() data: ServiceRequisitionRestrictionModel[] = [];
  @Input()
  item: ServiceRequisitionRestrictionModel;
  @Input() ServiceRequisitionRestrictionformGroup: FormGroup;
  @Input() submitted: boolean;
  showRequisionDetail: boolean = false;
  employeeTypedisabled: boolean = false;
  statusIdsdisabled: boolean = false;
  ShowFilter = true;
  showAll = false;
  limitSelection = false;
  // cities: Array<any> = [];
  // selectedItems: Array<any> = [];
  dropdownSettings: IDropdownSettings = {};
  DepartmentData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  locationData: CommonDropdownModel[] = [];
  employeeCategoryDate: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];

  constructor(
    private departmentService: DepartmentService,
    private facilityService: FacilityService,
    private commonService: CommonService,
    public translationService: ResourceTranslationService,
    public sharedService: SharedService
  ) { }

  ngOnInit() {
    ////this.item = new ServiceRequisitionRestrictionModel();
    this.departmentService.fetch_Enum("DepartmentType").then((response) => {
      this.DepartmentData = response;
    });

    this.facilityService.fetch_Enum("LocationType").then((response) => {
      this.locationData = response;
    });

    this.facilityService.fetchOdata("", "")
      .then((response: any) => {
        this.facilityData = response.value;
      });

    this.sharedService.fetch_Enum_From_HrService("EmployeeCategorys").then((response) => {
      this.employeeCategoryDate = response;
    });

    this.commonService.fetch_Enum('EmployeeStatus').then((response) => {
      this.statusData = response;
    });
    if(this.item.restrictionOnEmployeeLocation === true) {
      this.showRequisionDetail = true;
    }
    if(this.item.restrictionOnEmployeeType === true) {
      this.employeeTypedisabled = true;
    }
    if(this.item.restrictionOnEmployeeStatus === true) {
      this.statusIdsdisabled = true;
    }
    if(this.item.employeeTypeId != undefined) {
      this.item.employeeTypeId = JSON.parse(this.item.employeeTypeId);
    }
    if(this.item.statusIds != undefined) {
      this.item.statusIds = JSON.parse(this.item.statusIds);
    }
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "name",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
      allowSearchFilter: this.ShowFilter,
    };

    this.bindcompo();
  }
  public bindcompo() {
    this.requisitionRestrictions.bind(() =>
      new Promise((resolve) => {
        resolve(this.data);
      })
    );
    this.requisitionRestrictions.refresh();
  }

  getFacilityName(id: string) {
    if(id === undefined) {
      return;
    } else {
      return this.facilityData.find(x => x.id === id).displayName;
    }
  }
  getLocationName(id: string) {
    if(id === undefined) {
      return;
    } else {
      return this.locationData.find(x => x.id === id).displayName;
    }
  }


  public getData() {
    return this.requisitionRestrictions.dataSource.data;
  }

  public additem() {
    let item = new ServiceRequisitionRestrictionDetail();
    item.facilityId = undefined;
    item.locationId = undefined;
    if (this.requisitionRestrictions.dataSource.data === undefined)
      this.requisitionRestrictions.dataSource.data = [];
    this.requisitionRestrictions.addItem(item);
  }

  onItemSelect() {
    // console.log("onItemSelect", item);
    // console.log("form model", this.myForm.get("city").value);
  }

  onSelectAll() {
    //console.log("onSelectAll", items);
  }

  onDropDownClose() {
    //console.log("dropdown closed");
  }

  handleReset() {
    //this.myForm.get("employeeType").setValue([]);
  }
  get f() {
    return this.ServiceRequisitionRestrictionformGroup.controls;
  }
  onIsRequisonChange(item) {
    this.item.restrictionOnEmployeeLocation = !item.restrictionOnEmployeeLocation;
    this.showRequisionDetail = this.item.restrictionOnEmployeeLocation;
  }
  onRestrictionOnEmployeeTypeChange(item) {
    this.item.restrictionOnEmployeeType = !item.restrictionOnEmployeeType;
    this.employeeTypedisabled = this.item.restrictionOnEmployeeType;
  }
  onRestrictionOnEmployeeStatusChange(item) {
    // if(item.restrictionOnEmployeeStatus === true) {
    //   this.statusIdsdisabled = true;
    // }
    // else {
    //   this.statusIdsdisabled = false;
    // }
    this.item.restrictionOnEmployeeStatus = !item.restrictionOnEmployeeStatus;
    this.statusIdsdisabled = this.item.restrictionOnEmployeeStatus;
  }
}
