import {
  Component,
  OnInit,
  ViewChild,
  Input,
  Output,
  EventEmitter,
} from "@angular/core";
import {
  TableActionColumn,
  CommonDropdownModel,
  TableComponent,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { EmployeeContactDetailModel } from "../../models/employee-contact-detail";
import { MatTableDataSource } from "@angular/material/table";
import { EmployeeModel } from "../../models/employee-model";
import { EmployeeService } from "../../services/employee-service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "hr-employee-contact-table",
  templateUrl: "./employee-contact-table.component.html",
  styleUrls: ["./employee-contact-table.component.scss"],
})
export class EmployeeContactTableComponent implements OnInit {
  @Input() item: EmployeeContactDetailModel[];
  @Input() tableListName: string = "Employee-Contact-Table-list";
  @Output() onContactEdit = new EventEmitter<any>();
  countrylist: CommonDropdownModel[] = [];
  statelist: CommonDropdownModel[] = [];
  districtlist: CommonDropdownModel[] = [];
  citylist: CommonDropdownModel[] = [];

  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  edit: string = "";
  //datasource = new MatTableDataSource<EmployeeContactDetailModel>([]);

  constructor(
    private employeeService: EmployeeService,
    public common: CommonMethod,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // }
  ];

  redirectToEdit(row: EmployeeContactDetailModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onContactEdit.emit(row);
  }

  deleteItem(row: EmployeeContactDetailModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.item.forEach((element: EmployeeContactDetailModel) => {
                const country = this.countrylist.find(
                  (x) => x.id === element.country
                );

                if (country) {
                  element.countryName = country.displayName;
                }

                const state = this.statelist.find(
                  (x) => x.id === element.state
                );

                if (state) {
                  element.stateName = state.displayName;
                }

                const district = this.districtlist.find(
                  (x) => x.id === element.district
                );

                if (district) {
                  element.districtName = district.displayName;
                }
                const city = this.citylist.find((x) => x.id === element.city);

                if (city) {
                  element.cityName = city.displayName;
                }
              });
              resolve(this.item);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.countrylist ||
        current.countrylist.length == 0 ||
        !current.statelist ||
        current.statelist.length == 0 ||
        !current.districtlist ||
        current.districtlist.length == 0 ||
        !current.citylist ||
        current.citylist.length == 0
      ) {
        Promise.all<any>([
          this.sharedService.fetctOdataCountryList("", ""),
          this.sharedService.fetctOdataStateDataList("", ""),
          this.sharedService.fetctOdataDistrictsList("", ""),
          this.sharedService.fetctOdataCityList("", ""),
        ]).then(function (response: any) {
          current.countrylist = response[0].value;
          current.statelist = response[1].value;
          current.districtlist = response[2].value;
          current.citylist = response[3].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
