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
import { RoommasterService } from "../../services/roommaster-service";
import { RoommasterModel } from "../../models/roommaster-model";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import { WardmasterService } from "../../services/wardmaster-service";

@Component({
  selector: "cmn-roommasterlist",
  templateUrl: "./roommasterlist.component.html",
  styleUrls: ["./roommasterlist.component.scss"],
})
export class RoommasterListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Roommaster-list";
  datasource = new MatTableDataSource<RoommasterModel>([]);
  wardlist: CommonDropdownModel[] = [];
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedWardId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  constructor(
    private RoommasterService: RoommasterService,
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
      this.RoommasterService.getRoomMasters(
        filter,
        selectedId,
        this.selectedWardId
      )
        .then((response: any) => {
          this.BindMasterData().then(() => {
            response.body.forEach((element: RoommasterModel) => {
              const wardlist = this.wardlist.find(
                (x) => x.id === element.wardId
              );
              if (wardlist) {
                element.wardName = wardlist.displayName;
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
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.wardlist || current.wardlist.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.WardmasterService.fetchOdata("", ""),
        ]).then(function (response: any) {
          current.wardlist = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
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
    if (event.columnName === "wardName") {
      if (selectedColumn) this.selectedWardId = selectedColumn.id;
      else this.selectedWardId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [];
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
        return true;
      },
    },
  ];

  create() {
    this.router.navigate(["ipdservice/roommaster/create"]);
  }

  redirectToEdit(row: RoommasterModel) {
    this.router.navigate(["ipdservice/roommaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.RoommasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
