import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { UOMMasterModel } from "../../models/uom-master-model";
import { UOMMasterService } from "../../services/uom-master-service";
import {
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";

@Component({
  selector: "cmn-uom-master",
  templateUrl: "./uom-master.component.html",
  styleUrls: ["./uom-master.component.scss"],
})
export class UomMasterComponent implements OnInit {
  @Input() tableListName: string = "UOM-Master-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<UOMMasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  UOMTypedata: CommonDropdownModel[] = [];
  HasMasterDataAlreadyFetched: boolean = false;
  edit: string = "";
  delete: string = "";
  print: string = "";

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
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

  constructor(
    private uomMasterService: UOMMasterService,
    private router: Router,
    public common: CommonMethod,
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
          this.uomMasterService
            .getUOMMasters(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: UOMMasterModel) => {
                    const uomType = this.UOMTypedata.find(
                      (x) => x.id === element.uomTypeId
                    );
                    if (uomType) {
                      element.uomTypeId = uomType.displayName;
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );

    // this.tableComponent.bind((filter) =>
    //   new Promise((resolve, reject) => {
    //     const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
    //     this.uomMasterService
    //       .getUOMMasters(filter, selectedId)
    //       .then((response: any) => {
    //         resolve(response);
    //       })
    //       .catch((reason) => {
    //         reject(reason);
    //       });
    //   })
    // );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.HasMasterDataAlreadyFetched) {
        Promise.all<CommonDropdownModel[]>([
          this.uomMasterService.fetch_Enum("UOMType"),
        ]).then(function (response: any) {
          current.UOMTypedata = response[0];
          resolve();
          current.HasMasterDataAlreadyFetched = true;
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
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  create() {
    this.router.navigate(["generalmaster/uommaster/create"]);
  }

  redirectToEdit(row: UOMMasterModel) {
    this.router.navigate(["generalmaster/uommaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.uomMasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
