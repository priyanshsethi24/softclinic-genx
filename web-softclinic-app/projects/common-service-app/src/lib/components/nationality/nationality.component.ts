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
import { NationalityService } from "../../services/nationality-service";
import { Router } from "@angular/router";
import { NationalityModel } from "./../../models/nationality-model";
import { MatTableDataSource } from "@angular/material/table";

@Component({
  selector: "cmn-nationality",
  templateUrl: "./nationality.component.html",
  styleUrls: ["./nationality.component.scss"],
})
export class NationalityComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Nationality-list";

  datasource = new MatTableDataSource<NationalityModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  constructor(
    private nationalityService: NationalityService,
    private router: Router,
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

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;
      this.nationalityService
        .getNationalitys(filter, selectedId)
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
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "Nationality.Code",
      name: "code",
      orderBy: "DisplayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Nationality.NationalityName",
      name: "nationalityName",
      orderBy: "Name",
      isFilterAllowed: true,
      isDefaultColumn: true,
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
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  create() {
    this.router.navigate(["generalmaster/nationalitys/create"]);
  }

  redirectToEdit(row: NationalityModel) {
    this.router.navigate(["generalmaster/nationalitys/edit", row.id]);
  }

  deleteItem(id: string) {
    this.nationalityService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
