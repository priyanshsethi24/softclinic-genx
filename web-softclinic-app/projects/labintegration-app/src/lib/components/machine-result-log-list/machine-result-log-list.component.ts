import { MachineResultLogService } from "./../../services/machine-result-log-service";
import { MachineResultLogModel } from "./../../models/Machine-Result-Log";
import { MachineSettingModel } from "./../../models/machine-setting";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Router } from "@angular/router";
import { MachineSettingService } from "../../services/machine-setting-service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "lab-machine-result-log-list",
  templateUrl: "./machine-result-log-list.component.html",
  styleUrls: ["./machine-result-log-list.component.scss"],
})
export class MachineResultLogListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Machine-Result-Log-list";
  item: MachineSettingModel[] = [];

  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";

  machineTypeData: CommonDropdownModel[] = [];

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    public machineResultLogService: MachineResultLogService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }
  create() {}
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.machineResultLogService
            .getmachineResultLogs(filter, selectedId, this.selectedNameId)
            .then((response: any) => {
              this.BindMasterData().then(() => {
                response.body.forEach((element: MachineSettingModel) => {
                  this.item = response;
                });
                resolve(response);
              });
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

      Promise.all<any>([this.sharedService.getMachineTypeList("", "")]).then(
        function (response) {
          current.machineTypeData = response[0].value;
          resolve();
        }
      );
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "machineType") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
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
  ];

  redirectToEdit(row) {
    this.router.navigate(["labintegration/machineresultloglist"]);
  }
}
