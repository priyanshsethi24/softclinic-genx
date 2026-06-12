import {
  Component,
  OnInit,
  ViewChild,
  TemplateRef,
  Input,
  HostListener,
} from "@angular/core";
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
import { MatTableDataSource } from "@angular/material/table";
import { ContainerTypeModel } from "../../models/container-type-model";
import { ContainerTypeService } from "../../services/container-type-service";
import { from } from "rxjs";
import { Router } from "@angular/router";
import { AdditiveFixativeService } from "../../services/additive-fixative-service";
import { SharedService } from "../../services/shared.service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "app-container-types",
  templateUrl: "./container-types.component.html",
  styleUrls: ["./container-types.component.scss"],
})
export class ContainerTypesComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<ContainerTypeModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  selectedType: string = "";
  additivefixative: any = [];
  edit: string = "";
  //item: ContainerTypeModel;
  containertypeId: string;
  modalReference: NgbModalRef;
  isApiInProgress: boolean = false;
  @Input() tableListName: string = "Container-Type-list";

  constructor(
    private containerTypeService: ContainerTypeService,
    private additiveFixativeService: AdditiveFixativeService,
    private router: Router,
    private sharedService: SharedService,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
  ) {}

  ngOnInit() {
    /*if(!this.item) {
        this.item = new ContainerTypeModel();
  
      }*/
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.containerTypeService
            .gecontainertypes(
              filter,
              selectedId,
              this.selectedStatus,
              this.selectedType,
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ContainerTypeModel) => {
                    //binding additiveFixative

                    const additiveFixativeRes = this.additivefixative.find(
                      (x) => x.id === element.additiveFixative, //id
                    );

                    if (additiveFixativeRes) {
                      element.additiveFixativeType =
                        additiveFixativeRes.displayName; //name
                    }
                  });
                  this.isApiInProgress = false;
                  SwalLoaderUtility.hideLoader();
                  resolve(response);
                })
                .catch((reason) => {
                  this.isApiInProgress = false;
                  SwalLoaderUtility.hideLoader();
                  reject(reason);
                });
            })
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        }),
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
    if (event.columnName === "additiveFixativeType") {
      if (selectedColumn) this.selectedType = selectedColumn.id;
      else this.selectedType = "";
    }
    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.displayName;
      else this.selectedStatus = "";
    }
    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.additivefixative || current.additivefixative.length == 0) {
        Promise.all<any[any]>([
          this.sharedService.getAdditiveFixativeList("", ""),
        ]).then(function (response: any) {
          current.additivefixative = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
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
  @HostListener("window:keydown", ["$event"])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "A") {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    //this.router.navigate(["laboratory/container-type/create"]);
    //this.item = new ContainerTypeModel();
    this.containertypeId = "";
    this.Modalpopup();
  }

  redirectToEdit(row: ContainerTypeModel) {
    // this.router.navigate(["laboratory/container-type/edit", row.id]);
    //this.item.id = row.id;
    this.containertypeId = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.containerTypeService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom",
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {},
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }
}
