import { Component, OnInit, ViewChild, Inject, Input } from "@angular/core";
import {
  TableColumn,
  TableActionColumn,
  CommonDropdownModel,
  TableComponent,
  Filter,
  CsvExportService,
  ResourceTranslationService,
} from "pck-general-components";
import { DistrictService } from "../../services/district-service";
import { StateService } from "../../services/state-service";
import { CountryService } from "../../services/country-service";
import { Router } from "@angular/router";
import { DistrictModel } from "../../models/district-model";
import { CityService } from "../../services/city-service";

@Component({
  selector: "cmn-districts",
  templateUrl: "./districts.component.html",
  styleUrls: ["./districts.component.scss"],
})
export class DistrictsComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Districts-list";
  selectedStateId: string = "";
  selectedCountryId: string = "";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  countrylist: CommonDropdownModel[] = [];
  statelist: CommonDropdownModel[] = [];
  csvdata: any = [];
  constructor(
    private districtService: DistrictService,
    private stateService: StateService,
    private cityService: CityService,
    private countryService: CountryService,
    private router: Router,
    private csvexportservice: CsvExportService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;
      this.districtService
        .getDistricts(
          filter,
          selectedId,
          this.selectedStateId,
          this.selectedCountryId
        )
        .then((response: any) => {
          var responseList = response.body as DistrictModel[];
          var distrincts = responseList.filter(
            (item, i, arr) =>
              arr.findIndex((t) => t.countryID === item.countryID) === i
          );
          var countryids = distrincts.map((k) => k.countryID);
          var states = responseList.filter(
            (item, i, arr) =>
              arr.findIndex((t) => t.stateID === item.stateID) === i
          );
          var stateids = states.map((k) => k.stateID);
          this.BindDistinctMasterData(countryids, stateids).then(() => {
            response.body.forEach((element: DistrictModel) => {
              const country = this.countrylist.find(
                (x) => x.id === element.countryID
              );
              if (country) {
                element.countryName = country.displayName;
              }
              const state = this.statelist.find(
                (x) => x.id === element.stateID
              );
              if (state) {
                element.stateName = state.displayName;
              }
            });
            this.countrylist = [];
            this.statelist = [];
            resolve(response);
          });
        });
    });
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body
      );
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }

    if (event.columnName === "code") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }

    if (event.columnName === "stateName") {
      if (selectedColumn) this.selectedStateId = selectedColumn.id;
      else this.selectedStateId = "";
    }

    if (event.columnName === "countryName") {
      if (selectedColumn) this.selectedCountryId = selectedColumn.id;
      else this.selectedCountryId = "";
    }

    this.tableComponent.refresh();
  }

  private BindDistinctMasterData(
    countryIds: string[],
    stateIds: string[]
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.countryService.fetchOdata("id in( " + countryIds + ")", ""),
        this.stateService.fetchOdata("id in( " + stateIds + ")", ""),
      ]).then(function (response: any) {
        current.countrylist = response[0].value;
        current.statelist = response[1].value;
        resolve();
      });
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Common.Code",
      name: "code",
      orderBy: "DisplayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "District.DistrictName",
      name: "districtName",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "District.ShortName",
      name: "shortName",
      orderBy: "shortName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "District.StateName",
      name: "stateName",
      orderBy: "stateName",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "District.CountryName",
      name: "countryName",
      orderBy: "countryName",
      isFilterAllowed: false,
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
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  create() {
    this.router.navigate(["generalmaster/districts/create"]);
  }

  redirectToEdit(row: DistrictModel) {
    this.router.navigate(["generalmaster/districts/edit", row.id]);
  }

  deleteItem(id: string) {
    this.districtService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
