import { Component, OnInit, ViewChild, Inject, Input } from "@angular/core";
import {
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CsvExportService,
  Filter,
  ResourceTranslationService,
} from "pck-general-components";
import { WardmasterService } from "../../services/wardmaster-service";
import { WardmasterModel } from "../../models/wardmaster-model";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";

@Component({
  selector: "cmn-wardmasterlist",
  templateUrl: "./wardmasterlist.component.html",
  styleUrls: ["./wardmasterlist.component.scss"],
})
export class WardmasterListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "WardMaster-list";

  datasource = new MatTableDataSource<WardmasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  constructor(
    private WardmasterService: WardmasterService,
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
      this.WardmasterService.getWardMasters(filter, selectedId)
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
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "WardMaster.Code",
      name: "code",
      orderBy: "DisplayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Common.Name",
      name: "name",
      orderBy: "name",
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
    this.router.navigate(["ipdservice/wardmaster/create"]);
  }

  redirectToEdit(row: WardmasterModel) {
    this.router.navigate(["ipdservice/wardmaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.WardmasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
