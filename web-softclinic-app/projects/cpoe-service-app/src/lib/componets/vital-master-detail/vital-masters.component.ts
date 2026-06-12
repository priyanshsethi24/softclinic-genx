import { Component, Input, OnInit, ViewChild, HostListener } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableColumn,
  TableActionColumn,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { VitalMasterModel } from "../../models/vital-master-model";
import { Router } from "@angular/router";
import { VitalMasterService } from "../../services/vital-master-service";
import { SharedService } from "../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "cpoe-vital-masters",
  templateUrl: "./vital-masters.component.html",
  styleUrls: ["./vital-masters.component.scss"],
})
export class VitalMastersComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "VitalMaster-list";
  datasource = new MatTableDataSource<VitalMasterModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  selectedParameterCodeId: string = "";
  selectedParameterNameId: string = "";
  selectedParameterType: string = "";
  HasMasterDataAlreadyFetched: boolean = false;
  ParameterTypeData: CommonDropdownModel[] = [];
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private VitalMasterService: VitalMasterService,
    private router: Router,
    public SharedService: SharedService,
    public translationService: ResourceTranslationService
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
          const selectedId = this.selectedParameterCodeId
            ? this.selectedParameterCodeId
            : this.selectedParameterNameId;
          this.VitalMasterService.getVitalmasterMasters(
            filter,
            selectedId,
            this.selectedParameterType
          )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: VitalMasterModel) => {
                    const vendorType = this.ParameterTypeData.find(
                      (x) => x.id === element.parameterType
                    );
                    if (vendorType) {
                      element.parameterType = vendorType.displayName;
                    }
                  });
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
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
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
          this.SharedService.fetch_Enum_From_CPOEService(
            "VitalSignParameterTypes"
          ),
        ]).then(function (response: any) {
          current.ParameterTypeData = response[0];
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
      if (selectedColumn) this.selectedParameterCodeId = selectedColumn.id;
      else this.selectedParameterCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedParameterNameId = selectedColumn.id;
      else this.selectedParameterNameId = "";
    }
    if (event.columnName === "parameterType") {
      if (selectedColumn) this.selectedParameterType = selectedColumn.id;
      else this.selectedParameterType = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "VitalMaster.ParameterCode",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "VitalMaster.ParameterName",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "VitalMaster.ParameterType",
      name: "parameterType",
      orderBy: "parameterType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "VitalMaster.Active",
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
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // // {
    // //   icon: "delete",
    // //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    // //   click: (row: any) => {
    // //     this.deleteItem(row.id);
    // //   },
    // //   checkActionEnabled: false,
    // //   enabled: (row: any) => {
    // //     return true;
    // //   },
    // // },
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
    this.router.navigate(["cpoe/vitalmaster/create"]);
  }

  redirectToEdit(row: VitalMasterModel) {
    this.router.navigate(["cpoe/vitalmaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.VitalMasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
    }
  }
}
