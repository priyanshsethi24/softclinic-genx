import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableColumn,
  TableActionColumn,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { ManufacturervendorModel } from "../../models/manufacturervendor-model";
import { Router } from "@angular/router";
import { ManufacturevendorsService } from "../../services/manufacturevendors-service";

@Component({
  selector: "invt-manufacturevendors",
  templateUrl: "./manufacturevendors.component.html",
  styleUrls: ["./manufacturevendors.component.scss"],
})
export class ManufacturevendorsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Manufacturevendor-list";

  datasource = new MatTableDataSource<ManufacturervendorModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedvendorType: string = "";
  HasMasterDataAlreadyFetched: boolean = false;
  VendorTypeData: CommonDropdownModel[] = [];
  edit: string = "";

  constructor(
    private ManufacturevendorService: ManufacturevendorsService,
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
          this.ManufacturevendorService.getManufacturervendors(
            filter,
            selectedId,
            this.selectedvendorType
          )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ManufacturervendorModel) => {
                    const vendorType = this.VendorTypeData.find(
                      (x) => x.id === element.vendorType
                    );
                    if (vendorType) {
                      element.vendorType = vendorType.displayName;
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
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.HasMasterDataAlreadyFetched) {
        Promise.all<CommonDropdownModel[]>([
          this.ManufacturevendorService.fetch_Enum("VendorTypeList"),
        ]).then(function (response: any) {
          current.VendorTypeData = response[0];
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
    if (event.columnName === "vendorType") {
      if (selectedColumn) this.selectedvendorType = selectedColumn.id;
      else this.selectedvendorType = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Manufacturevendor.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Manufacturevendor.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Manufacturevendor.VendorType",
      name: "vendorType",
      orderBy: "vendorType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
  ];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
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
  // ngOnInit() { }

  create() {
    this.router.navigate(["inventory/manufacturevendors/create"]);
  }

  redirectToEdit(row: ManufacturervendorModel) {
    this.router.navigate(["inventory/manufacturevendors/edit", row.id]);
  }

  deleteItem(id: string) {
    this.ManufacturevendorService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
