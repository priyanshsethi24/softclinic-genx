import {
  Component,
  Input,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  InlineEditableTableComponent,
} from "pck-general-components";
import { DepartmentsModel } from "../../model/departments-model";
import { SharedService } from "../../service/shared.service";

@Component({
  selector: "user-department",
  templateUrl: "./department.component.html",
  styleUrls: ["./department.component.css"],
})
export class DepartmentComponent implements OnInit {
  @Input() public facilityId: any;
  @Input() item: DepartmentsModel[];
  @Input() isEdit: boolean;
  @ViewChild("stateTable", { static: true })
  public tableComponent: InlineEditableTableComponent;
  FacilityData: any = [];
  departmentData: any = [];
  locationTypeData: any;
  departmentsIdData: any = [];

  constructor(private sharedservice: SharedService) {}

  ngOnInit() {
    this.bindcompo();
    this.sharedservice.facilityDepatSelect.subscribe((res: any) => {
      var updateItem = this.item.filter((x) => x.facilityId === res.facilityId);
      updateItem.forEach((ele) => {
        ele.selectAll = res.selected;
      });
    });
  }

  public bindcompo(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.tableComponent.bind(
        () =>
          new Promise((resolve, reject) => {
            this.BindMasterData().then(() => {
              if (this.isEdit) {
                this.departmentData.forEach((ele) => {
                  if (ele.locationTypeId === "WARD") {
                    if (!this.item.some((e) => e.departmentId === ele.id)) {
                      var department = this.departmentData.find(
                        (x) => x.id == ele.id
                      );
                      if (department) {
                        var departmentObj = new DepartmentsModel();
                        departmentObj.id = undefined;
                        departmentObj.departmentId = department.id;
                        departmentObj.userid = ele.userid;
                        departmentObj.selectAll = false;
                        departmentObj.name = department.displayName;
                        departmentObj.facilityName = department.facilityName;
                        departmentObj.locationTypeId =
                          department.locationTypeId;
                        this.item.push(departmentObj);
                      }
                    }
                  } else {
                    const depart = this.departmentData.find(
                      (x) => x.id === ele.id
                    );
                    if (depart) {
                      var department = this.departmentData.find(
                        (x) => x.id == ele.id
                      );

                      if (
                        department &&
                        !this.item.some((e) => e.departmentId === depart.id)
                      ) {
                        var departmentObj = new DepartmentsModel();
                        departmentObj.id = undefined;
                        departmentObj.departmentId = department.id;
                        departmentObj.userid = ele.userid;
                        departmentObj.selectAll = false;
                        departmentObj.name = department.displayName;
                        departmentObj.facilityName = department.facilityName;
                        departmentObj.locationTypeId =
                          department.locationTypeId;
                        this.item.push(departmentObj);
                      }
                    }
                  }
                });

                this.item.forEach((element) => {
                  if (
                    element.locationTypeId == "Ward" ||
                    element.locationTypeId == "WARD"
                  ) {
                    var department = this.departmentData.find(
                      (x) => x.id == element.departmentId
                    );
                    if (department) {
                      element.name = department.displayName;
                    }

                    const addFacilityName = this.FacilityData.find(
                      (x) =>
                        x.locationId ===
                        department.locationHierarchy.locationChildId
                    );
                    if (addFacilityName) {
                      element.facilityName = addFacilityName.displayName;
                    }

                    const forFacilityId = this.FacilityData.find(
                      (x) =>
                        x.locationId ===
                        department.locationHierarchy.locationChildId
                    );
                    if (forFacilityId) {
                      element.facilityId = forFacilityId.id;
                    }

                    const locationTYpeList = this.locationTypeData.find(
                      (x) => x.id === department.locationTypeId
                    );
                    if (locationTYpeList) {
                      element.locationTypeId = locationTYpeList.displayName;
                    }
                  } else if (
                    element.locationTypeId.toLowerCase() ==
                      "DEPARTMENT".toLowerCase() ||
                    element.locationTypeId.toLowerCase() == "department"
                  ) {
                    console.log(element.locationTypeId);
                    var department1 = this.departmentsIdData.find(
                      (x) => x.id == element.departmentId
                    );
                    var department2 = this.departmentsIdData.find(
                      (x) => x.locationId == element.departmentId
                    );

                    if (department2) {
                      const depart = this.departmentsIdData.find(
                        (x) => x.locationId === element.departmentId
                      );
                      if (depart) {
                        element.departmentId = depart.id;
                        element.name = department2.displayName;
                      }
                      if (element.facilityId) {
                        const addFacilityName = this.FacilityData.find(
                          (x) => x.locationId === element.facilityId
                        );
                        if (addFacilityName) {
                          element.facilityName = addFacilityName.displayName;
                        }

                        const forFacilityId = this.FacilityData.find(
                          (x) => x.locationId === element.facilityId
                        );
                        if (forFacilityId) {
                          element.facilityId = forFacilityId.id;
                        }
                      } else {
                        const addFacilityName = this.FacilityData.find(
                          (x) => x.id === department2.facilityId
                        );
                        if (addFacilityName) {
                          element.facilityName = addFacilityName.displayName;
                          element.facilityId = addFacilityName.id;
                        }
                      }
                    } else if (department1) {
                      const depart = this.departmentsIdData.find(
                        (x) => x.id === element.departmentId
                      );
                      if (depart) {
                        element.name = depart.displayName;
                      }

                      const addFacilityName = this.FacilityData.find(
                        (x) => x.id === element.facilityId
                      );
                      if (addFacilityName) {
                        element.facilityName = addFacilityName.displayName;
                      }

                      const forFacilityId = this.FacilityData.find(
                        (x) => x.id === element.facilityId
                      );
                      if (forFacilityId) {
                        element.facilityId = forFacilityId.id;
                      }
                    } else {
                      const depart = this.departmentData.find(
                        (x) => x.id === element.departmentId
                      );
                      if (depart) {
                        element.name = depart.displayName;
                      }

                      if (depart != null || depart != undefined) {
                        if (
                          depart.locationHierarchy != null ||
                          depart.locationHierarchy != undefined ||
                          depart.locationHierarchy != ""
                        ) {
                          const addFacilityName = this.FacilityData.find(
                            (x) =>
                              x.locationId ===
                              depart.locationHierarchy.locationChildId
                          );
                          if (addFacilityName) {
                            element.facilityName = addFacilityName.displayName;
                          }

                          const forFacilityId = this.FacilityData.find(
                            (x) =>
                              x.locationId ===
                              depart.locationHierarchy.locationChildId
                          );
                          if (forFacilityId) {
                            element.facilityId = forFacilityId.id;
                          }
                        }
                      }
                    }

                    const locationTypeList = this.locationTypeData.find(
                      (x) => x.id === element.locationTypeId
                    );
                    if (locationTypeList) {
                      element.locationTypeId = locationTypeList.displayName;
                    }
                  }
                });

                this.item = this.item.filter((x) => x.facilityId);
                this.item = this.getUnique(this.item, "departmentId");
                this.item.forEach(x => x.selectAll = x.selectAll || false);
                resolve(this.item);
              } else {
                this.departmentData.forEach((element: any) => {
                  element.departmentId = element.id;
                  element.id = undefined;
                  if (
                    element.locationTypeId.toLowerCase() ==
                      "DEPARTMENT".toLowerCase() ||
                    element.locationTypeId.toLowerCase() == "department"
                  ) {
                    const depart = this.departmentsIdData.find(
                      (x) => x.locationId === element.departmentId
                    );
                    if (depart) {
                      element.departmentId = depart.id;
                    }
                  }

                  const facilityNameList = this.FacilityData.find(
                    (x) =>
                      x.locationId === element.locationHierarchy.locationChildId
                  );
                  if (facilityNameList) {
                    element.facilityName = facilityNameList.displayName;
                  }

                  const facilityIdList = this.FacilityData.find(
                    (x) =>
                      x.locationId === element.locationHierarchy.locationChildId
                  );
                  if (facilityIdList) {
                    element.facilityId = facilityIdList.id;
                  }

                  const locationList = this.locationTypeData.find(
                    (x) => x.id === element.locationTypeId
                  );
                  if (locationList) {
                    element.locationTypeId = locationList.displayName;
                  }
                });

                this.departmentData = this.departmentData.filter(
                  (x) => x.facilityId
                );
                this.departmentData.forEach(x => x.selectAll = false);
                this.item = this.departmentData;
              }
              resolve(this.item);
            });
          })
      );
      resolve();
      this.tableComponent.refresh();
    });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.FacilityData ||
        current.FacilityData.length == 0 ||
        !current.departmentData ||
        current.departmentData.length == 0 ||
        !current.locationTypeData ||
        current.locationTypeData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getFacilityList(
            "",
            "id, name, displayName, locationId"
          ),
          this.sharedservice.getLocationListExpan(
            "locationTypeId eq 'DEPARTMENT' or locationTypeId eq 'WARD'",
            "id, name, displayName, locationTypeId",
            false,
            "locationHierarchy"
          ),
          this.sharedservice.fetch_Enum("LocationType"),
          this.sharedservice.getDepartmentList(
            "",
            "id,name,displayName,locationId,facilityId"
          ),
        ]).then(function (response: any) {
          current.FacilityData = response[0].value;
          current.departmentData = response[1].value;
          current.locationTypeData = response[2];
          current.departmentsIdData = response[3].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  selectClick(row) {
    row.selectAll = !row.selectAll;
    this.tableComponent.checkForIsChecked.next(undefined);
  }

  onSelectAllCheckBox(isSelected: boolean) {
    this.item.forEach((element) => {
      element.selectAll = isSelected;
    });
  }

  getUnique(arr, comp) {
    const unique = arr
      .map((e) => e[comp])
      .map((e, i, final) => final.indexOf(e) === i && i)
      .filter((e) => arr[e])
      .map((e) => arr[e]);
    return unique;
  }
}
