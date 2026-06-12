import { Component, OnInit, ViewChild, Inject, Input } from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  Filter,
  CsvExportService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { StateService } from "../../services/state-service";
import { Router } from "@angular/router";
import { StateModel } from "../../models/state-model";
import { CountryService } from "../../services/country-service";

@Component({
  selector: "cmn-states",
  templateUrl: "./states.component.html",
  styleUrls: ["./states.component.scss"],
})
export class StatesComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "States-list";

  datasource = new MatTableDataSource<StateModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedCountryId: string = "";
  countrylist: CommonDropdownModel[] = [];
  csvdata: any = [];
  edit: string = "";
  delete: string = "";
  print: string = "";

  constructor(
    public common: CommonMethod,
    private stateService: StateService,
    private countryService: CountryService,
    private router: Router,
    public translationService: ResourceTranslationService,
    private csvexportservice: CsvExportService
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

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;
      this.stateService
        .getStates(filter, selectedId, this.selectedCountryId)
        .then((response: any) => {
          this.BindMasterData().then(() => {
            response.body.forEach((element: StateModel) => {
              const countrylist = this.countrylist.find(
                (x) => x.id === element.countryID
              );
              if (countrylist) {
                element.countryName = countrylist.displayName;
              }
            });
            resolve(response);
          });
        })
        .catch((reason) => {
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
    if (event.columnName === "countryName") {
      if (selectedColumn) this.selectedCountryId = selectedColumn.id;
      else this.selectedCountryId = "";
    }

    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.countrylist || current.countrylist.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.countryService.fetchOdata("", ""),
        ]).then(function (response: any) {
          current.countrylist = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "State.Title",
      name: "Title",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Common.Code",
      name: "code",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "State.StateName",
      name: "stateName",
      orderBy: "displayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "State.Type",
      name: "stateType",
      orderBy: "stateType",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "State.StateShortName",
      name: "stateShortName",
      orderBy: "stateShortName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "State.CountryName",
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
      // title: this.edit = this.translationService.translate("Common.Edit"),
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
  // ngOnInit() { }

  create() {
    this.router.navigate(["generalmaster/states/create"]);
  }

  redirectToEdit(row: StateModel) {
    this.router.navigate(["generalmaster/states/edit", row.id]);
  }

  deleteItem(id: string) {
    this.stateService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
