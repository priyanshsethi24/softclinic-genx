import { map } from "rxjs/operators";
import {
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
} from "pck-general-components";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import { MachineTypeMappingModel } from "../../models/machine-type-mapping";
import { SharedService } from "../../services/shared.service";
import { MachineTypeMappingService } from "../../services/machine-type-mapping-service";

@Component({
  selector: "lab-machine-type-mapping",
  templateUrl: "./machine-type-mapping.component.html",
  styleUrls: ["./machine-type-mapping.component.scss"],
})
export class MachineTypeMappingComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Machine-Type-Mapping-list";
  ////datasource = new MatTableDataSource<MachineTypeMappingModel>([]);
  item: MachineTypeMappingModel[] = [];

  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  machineTypeData: CommonDropdownModel[] = [];
  machineSettingList: any = [];

  constructor(
    private router: Router,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService,
    public machineTypeMappingService: MachineTypeMappingService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }
  // private prepareDataSource() {
  //   this.tableComponent.bind((filter) =>
  //     new Promise((resolve, reject) => {
  //       const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
  //       this.machineTypeMappingService
  //         .getMachinetypemappings(filter, selectedId, this.selectedNameId)
  //         .then((response: any) => {
  //           this.BindMasterData()
  //             .then(() => {
  //               response.body.forEach((element: MachineTypeMappingModel) => {

  //                 var setting = this.machineSettingList.find(x => x.id == element.machineSettingId);
  //                 if(setting) {
  //                   var data = this.machineTypeData.find(x => x.id == setting.machineType);
  //                   if(data) {
  //                     element.machineSettingId = data.displayName;
  //                   }
  //                 }
  //               });
  //               resolve(response);
  //             })

  //         })
  //         .catch((reason) => {
  //           reject(reason);
  //         });
  //     })
  //   );
  // }

  // private BindMasterData(): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     Promise.all<any>([
  //       this.sharedService.getMachineTypeList("", ""),
  //       this.sharedService.machineSettingfetchodata("", "id,MachineType")
  //     ]).then(function (response) {
  //       current.machineTypeData = response[0].value;
  //       current.machineSettingList = response[1].value;
  //       resolve();
  //     });

  //   });
  // }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.machineTypeMappingService
            .getMachinetypemappings(filter, selectedId, this.selectedNameId)
            .then((response: any) => {
              resolve(response);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "machineTestName") {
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

  create() {
    this.router.navigate(["labintegration/machine-type-mapping/create"]);
  }
  redirectToEdit(row: MachineTypeMappingModel) {
    this.router.navigate(["labintegration/machine-type-mapping/edit", row.id]);
  }
}
