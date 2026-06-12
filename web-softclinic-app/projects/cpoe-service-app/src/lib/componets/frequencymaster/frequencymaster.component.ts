import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { FrequencymasterModel } from "../../models/frequencymaster-model";
import { FrequencymasterService } from "../../services/frequencymaster-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cpoe-frequencymaster",
  templateUrl: "./frequencymaster.component.html",
  styleUrls: ["./frequencymaster.component.scss"],
})
export class FrequencymasterComponent implements OnInit {
  @Input() tableListName: string = "Frequencymaster-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<FrequencymasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private frequencymasterService: FrequencymasterService,
    private router: Router,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.frequencymasterService
            .getFrequencyMasters(filter, selectedId)
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              resolve(response);
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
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
      label: "Frequencymaster.Value",
      name: "value",
      orderBy: "value",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Frequencymaster.Qty",
      name: "qty",
      orderBy: "qty",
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
      checkActionEnabled: true,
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
    //     if(row.status == "INACTIVE") {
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
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];

  create() {
    this.router.navigate(["cpoe/frequencymaster/create"]);
  }

  redirectToEdit(row: FrequencymasterModel) {
    this.router.navigate(["cpoe/frequencymaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.frequencymasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.create();
    }
  }
}
