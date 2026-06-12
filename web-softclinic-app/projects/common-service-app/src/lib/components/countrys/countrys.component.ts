import { Component, OnInit, ViewChild, Inject, Input } from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CsvExportService,
  Filter,
  ResourceTranslationService,
} from "pck-general-components";
import { CountryService } from "../../services/country-service";
import { Router } from "@angular/router";
import { CountryModel } from "../../models/country-model";
import { MatTableDataSource } from "@angular/material/table";

@Component({
  selector: "cmn-countrys",
  templateUrl: "./countrys.component.html",
  styleUrls: ["./countrys.component.scss"],
})
export class CountrysComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Countrys-list";

  datasource = new MatTableDataSource<CountryModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  shortnameId: string = "";
  telephoneId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  csvdata: any = [];
  constructor(
    private countryService: CountryService,
    private router: Router, // private translationService: TranslationService, // private translation: ResourceTranslationService
    private csvexportservice: CsvExportService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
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
      var displayNameTitle = this.translationService
        .translate("Country.Name")
        .toLocaleLowerCase()
        .replace(" ", "");

      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        displayNameTitle
      );
    });
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;
      this.countryService
        .getCountrys(filter, selectedId)
        .then((response: any) => {
          resolve(response);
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
    // if(event.columnName === 'telephoneCode') {
    //   if (selectedColumn)
    //     this.telephoneId = selectedColumn.id;
    //   else
    //     this.telephoneId = '';
    // }
    // if(event.columnName === 'shortName') {
    //   if (selectedColumn)
    //     this.shortnameId = selectedColumn.id;
    //   else
    //     this.shortnameId = '';
    // }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "Country.Code",
      name: "code",
      orderBy: "DisplayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Country.CountryName",
      name: "countryName",
      orderBy: "Name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Country.ShortName",
      name: "shortName",
      orderBy: "shortName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Country.TelephoneCode",
      name: "telephoneCode",
      orderBy: "telephoneCode",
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
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.code == "IND") {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "InActive") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];

  create() {
    this.router.navigate(["generalmaster/countries/create"]);
  }

  redirectToEdit(row: CountryModel) {
    this.router.navigate(["generalmaster/countries/edit", row.id]);
  }

  deleteItem(id: string) {
    this.countryService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
