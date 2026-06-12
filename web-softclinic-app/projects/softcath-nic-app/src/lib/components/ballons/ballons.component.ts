import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { BallonMasterModel } from "../../models/ballon-master-model";
import { BallonMasterService } from "../../services/ballon-master-service";

@Component({
  selector: "nic-ballons",
  templateUrl: "./ballons.component.html",
  styleUrls: ["./ballons.component.scss"],
})
export class BallonsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Ballons-list";

  datasource = new MatTableDataSource<BallonMasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  constructor(
    private ballonMasterService: BallonMasterService,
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
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.ballonMasterService
            .getBallonMasters(filter, selectedId)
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
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "Common.Code",
      name: "code",
      orderBy: "code",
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
    this.router.navigate(["softcath/ballon/create"]);
  }

  redirectToEdit(row: BallonMasterModel) {
    this.router.navigate(["softcath/ballon/edit", row.id]);
  }

  deleteItem(id: string) {
    this.ballonMasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
