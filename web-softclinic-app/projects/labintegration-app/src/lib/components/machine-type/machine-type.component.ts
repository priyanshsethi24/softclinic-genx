import { MachineTypeService } from "./../../services/machine-type-service";
import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
} from "pck-general-components";
import { MachineTypeModel } from "../../models/machine-type";
import { MatTableDataSource } from "@angular/material/table";

@Component({
  selector: "lab-machine-type",
  templateUrl: "./machine-type.component.html",
  styleUrls: ["./machine-type.component.scss"],
})
export class MachineTypeComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Machine-Type-list";
  datasource = new MatTableDataSource<MachineTypeModel>([]);

  edit: string = "";
  selectedCodeId: string = "";
  selectedNameId: string = "";

  constructor(
    private router: Router,
    public translationService: ResourceTranslationService,
    private machineTypeService: MachineTypeService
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
          this.machineTypeService
            .gemachinetype(filter, selectedId, this.selectedNameId)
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
    if (event.columnName === "name") {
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
    this.router.navigate(["labintegration/machine-type/create"]);
  }

  redirectToEdit(row: MachineTypeModel) {
    this.router.navigate(["labintegration/machine-type/edit", row.id]);
  }

  deleteItem(id: string) {
    this.machineTypeService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
