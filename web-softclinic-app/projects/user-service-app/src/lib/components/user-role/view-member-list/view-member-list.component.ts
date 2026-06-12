import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  TableComponent,
} from "pck-general-components";
import { FacilitiesModel } from "../../../model/facilities-model";
import { SharedService } from "../../../service/shared.service";
import { UserMastersService } from "../../../service/user-masters-service";
import { UserRoleService } from "../../../service/user-role-service";

@Component({
  selector: "user-view-member-list",
  templateUrl: "./view-member-list.component.html",
  styleUrls: ["./view-member-list.component.scss"],
})
export class ViewMemberListComponent implements OnInit, OnChanges {
  @Input() tableListName: string = "User-Role-Member-List";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() id: string;
  selectedNameId: string = "";
  count: number = 0;
  facilityData: any;

  facilityItem: FacilitiesModel = new FacilitiesModel();
  facilityName: any;
  facilityNameId: string;

  constructor(
    private userroleService: UserRoleService,
    private userMastersService: UserMastersService,
    public common: CommonMethod,
    private sharedservice: SharedService
  ) {}

  ngOnInit() {
    this.prepareMemberDataSource();
  }
  ngOnChanges(changes: SimpleChanges) {
    this.prepareMemberDataSource();
  }
  public prepareMemberDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          // const selectedId = this.selectedCodeId;
          //// this.facilityNameId
          if (this.id) {
            this.userMastersService
              .getRoleUsers(filter, this.id)
              .then((response: any) => {
                this.count = response.body.length;
                this.BindMasterData().then(() => {
                  response.body.forEach((element) => {
                    const facility = this.facilityData.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facility) {
                      element.facilityName = facility.displayName;
                    } else {
                      element.facilityName = "";
                    }
                  });
                });
                resolve(response);
              })
              .catch((reason) => {
                reject(reason);
              });
          } else {
            this.userroleService
              .getUsers(this.id)
              .then((response: any) => {
                this.count = response.length;
                // resolve(response);

                this.BindMasterData().then(() => {
                  response.forEach((element) => {
                    const facility = this.facilityData.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facility) {
                      element.facilityName = facility.displayName;
                    } else {
                      element.facilityName = "";
                    }
                  });
                  resolve(response);
                });
              })
              .catch((reason) => {
                reject(reason);
              });
          }
        })
    );
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }

    if (event.columnName === "facilityName") {
      if (selectedColumn) this.facilityNameId = selectedColumn.id;
      else this.facilityNameId = "";
    }
    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.facilityData || current.facilityData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getFacilityList("", ""),
        ]).then(function (response: any) {
          current.facilityData = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
