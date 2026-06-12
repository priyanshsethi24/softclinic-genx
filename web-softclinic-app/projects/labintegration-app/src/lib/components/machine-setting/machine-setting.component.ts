import { MachineSettingService } from "./../../services/machine-setting-service";
import { MachineSettingModel } from "./../../models/machine-setting";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { MachineTypeService } from "./../../services/machine-type-service";
import {
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "lab-machine-setting",
  templateUrl: "./machine-setting.component.html",
  styleUrls: ["./machine-setting.component.scss"],
})
export class MachineSettingComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Machine-Setting-list";
  // datasource = new MatTableDataSource<MachineSettingModel>([]);
  item: MachineSettingModel[] = [];

  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";

  machineTypeData: CommonDropdownModel[] = [];

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    public machineSettingService: MachineSettingService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.machineSettingService
            .getMachinesettings(filter, selectedId, this.selectedNameId)
            .then((response: any) => {
              this.BindMasterData().then(() => {
                response.body.forEach((element: MachineSettingModel) => {
                  const MachineType = this.machineTypeData.find(
                    (x) => x.id === element.machineType
                  );

                  if (MachineType) {
                    element.machineType = MachineType.displayName;
                  }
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

  create() {
    this.router.navigate(["labintegration/machine-setting/create"]);
  }
  redirectToEdit(row: MachineSettingModel) {
    this.router.navigate(["labintegration/machine-setting/edit", row.id]);
  }

  deleteItem(id: string) {
    this.machineSettingService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
