import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { Router } from "@angular/router";
import { MatTableDataSource } from "@angular/material/table";
import { ItemModel } from "../../models/item-model";
import { ItemService } from "../../services/ItemService";
import { ManufacturevendorsService } from "../../services/manufacturevendors-service";

@Component({
  selector: "invt-item",
  templateUrl: "./item.component.html",
  styleUrls: ["./item.component.scss"],
})
export class ItemComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Item-list";

  datasource = new MatTableDataSource<ItemModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedhsnCodeId: string = "";
  selectedAppGenId: string = "";
  itemManufacturerList: CommonDropdownModel[] = [];
  itemTypeList: CommonDropdownModel[] = [];
  edit: string = "";
  constructor(
    public translationService: ResourceTranslationService,
    private itemservice: ItemService,
    private manufacturevendorsService: ManufacturevendorsService,
    public common: CommonMethod,
    private router: Router // private translationService: TranslationService, // private translation: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.BindMasterData();
    this.prepareDataSource();
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId
            ? this.selectedNameId
            : this.selectedhsnCodeId
            ? this.selectedhsnCodeId
            : this.selectedAppGenId;
          this.itemservice
            .getItem(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData().then(async () => {
                response.body.forEach((element: ItemModel) => {
                  // if(element.itemuomaccount != null && element.itemuomaccount != undefined) {
                  //   const manufacturerName = this.itemManufacturerList.find(
                  //     (x) => x.id === element.itemuomaccount.manufacturerCode
                  //   );
                  //   if(manufacturerName) {
                  //     element.manufacturerCode = manufacturerName.displayName;
                  //   }
                  // }

                  const itemTypeName = this.itemTypeList.find(
                    (x) => x.name === element.itemType
                  );
                  if (itemTypeName) {
                    element.itemType = itemTypeName.displayName;
                  }

                  resolve(response);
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
      Promise.all<CommonDropdownModel[]>([
        this.itemservice.fetchItemTypeMasterOdata(
          "",
          "id,name,displayName,itemType &$orderby=code"
        ),
      ]).then(function (response: any) {
        current.itemTypeList = response[0].value;
        resolve();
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
    if (event.columnName === "hsnCode") {
      if (selectedColumn) this.selectedhsnCodeId = selectedColumn.id;
      else this.selectedhsnCodeId = "";
    }

    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Item.Item",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Item.ItemName",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Item.HSN",
      name: "hsnCode",
      orderBy: "hsnCode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Item.ItemType",
      name: "ItemType",
      orderBy: "ItemType",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Item.Manufacturer",
      name: "Manufacturer",
      orderBy: "Manufacturer",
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
    this.router.navigate(["inventory/item/create"]);
  }

  redirectToEdit(row: ItemModel) {
    this.router.navigate(["inventory/item/edit", row.id]);
  }

  deleteItem(id: string) {
    this.itemservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
