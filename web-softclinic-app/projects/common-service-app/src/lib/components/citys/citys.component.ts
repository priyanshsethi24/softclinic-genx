import {
  Component,
  OnInit,
  ViewChild,
  Inject,
  Input,
  HostListener,
} from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  CommonDropdownModel,
  TableComponent,
  Filter,
  CsvExportService,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { CityService } from "../../services/city-service";
import { Router } from "@angular/router";
import { CityModel } from "../../models/city-model";
import { CountryService } from "../../services/country-service";
import { DistrictService } from "../../services/district-service";
import { StateService } from "../../services/state-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cmn-citys",
  templateUrl: "./citys.component.html",
  styleUrls: ["./citys.component.scss"],
})
export class CitysComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Citys-list";

  datasource = new MatTableDataSource<CityModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  countryId: string = "";
  stateId: string = "";
  districtId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  isApiInProgress: boolean = false;
  countrylist: CommonDropdownModel[] = [];
  statelist: CommonDropdownModel[] = [];
  districtlist: CommonDropdownModel[] = [];
  citylist: CommonDropdownModel[] = [];

  constructor(
    private cityService: CityService,
    private countryService: CountryService,
    private stateService: StateService,
    private router: Router,
    private districtService: DistrictService,
    private csvexportservice: CsvExportService,
    public common: CommonMethod,
    // private translationService: TranslationService,
    private translationService: ResourceTranslationService,
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  @HostListener("document:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === "A") {
      event.preventDefault();
      this.create();
    }
    if (event.altKey && event.shiftKey && event.key === "E") {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        }),
    );
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
      );
    });
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isApiInProgress) {
        reject("API already in progress");
        return;
      }
      this.isApiInProgress = true;
      SwalLoaderUtility.showLoader();
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;
      this.cityService
        .getCitys(
          filter,
          selectedId,
          this.countryId,
          this.stateId,
          this.districtId,
        )
        .then((response: any) => {
          this.BindMasterData().then(() => {
            response.body.forEach((element: CityModel) => {
              const country = this.countrylist.find(
                (x) => x.id === element.countryID,
              );
              if (element.place.toUpperCase() == "ISCITY") {
                element.place = "Is City";
              } else if (element.place.toUpperCase() == "ISAREA") {
                element.place = "Is Area";
              } else if (element.place.toUpperCase() == "ISTOWN") {
                element.place = "Is Town";
              }
              if (country) {
                element.countryName = country.displayName;
              }
              const state = this.statelist.find(
                (x) => x.id === element.stateID,
              );
              if (state) {
                element.stateName = state.displayName;
              }
              const district = this.districtlist.find(
                (x) => x.id === element.districtID,
              );
              if (district) {
                element.districtName = district.displayName;
              }
            });
            SwalLoaderUtility.hideLoader();
            this.isApiInProgress = false;
            resolve(response);
          });
        })
        .catch((reason) => {
          SwalLoaderUtility.hideLoader();
          this.isApiInProgress = false;
          reject(reason);
        });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "districtName") {
      if (selectedColumn) this.districtId = selectedColumn.id;
      else this.districtId = "";
    }
    if (event.columnName === "countryName") {
      if (selectedColumn) this.countryId = selectedColumn.id;
      else this.countryId = "";
    }
    if (event.columnName === "stateName") {
      if (selectedColumn) this.stateId = selectedColumn.id;
      else this.stateId = "";
    }
    this.tableComponent.refresh();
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
        current.districtlist.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.countryService.fetchOdata("", ""),
          this.stateService.fetchOdata("", ""),
          this.districtService.fetchOdata("", ""),
        ]).then(function (response: any) {
          current.countrylist = response[0].value;
          current.statelist = response[1].value;
          current.districtlist = response[2].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "City.CityCode",
      name: "code",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "City.CityName",
      name: "cityName",
      orderBy: "displayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "City.Place",
      name: "place",
      orderBy: "place",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "City.ShortName",
      name: "shortName",
      orderBy: "shortName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "City.TelephoneNumber",
      name: "telephoneNumber",
      orderBy: "telephoneNumber",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "City.DistrictName",
      name: "districtName",
      orderBy: "districtName",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "City.StateName",
      name: "stateName",
      orderBy: "stateName",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "City.CountryName",
      name: "countryName",
      orderBy: "countryName",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "City.PinCode",
      name: "pinCode",
      orderBy: "pinCode",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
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
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    // {
    //   icon: "print",
    //   // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  create() {
    this.router.navigate(["generalmaster/cities/create"]);
  }

  redirectToEdit(row: CityModel) {
    this.router.navigate(["generalmaster/cities/edit", row.id]);
  }

  deleteItem(id: string) {
    this.cityService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
