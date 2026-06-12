import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { BedmasterService } from "../../services/bedmaster-service";
import {
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableColumn,
  TableActionColumn,
} from "pck-general-components";
import { BedSpecificationModel } from "../../models/bedspecification-model";
import { BedSpecificationService } from "../../services/bedspecification-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "ipd-bedspecification",
  templateUrl: "./bedspecification.component.html",
  styleUrls: ["./bedspecification.component.scss"],
})
export class BedspecificationComponent implements OnInit {
  @Input() tableListName: string = "Bed-Specification-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<BedSpecificationModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  anstypeId: string = "";
  anstype: CommonDropdownModel[];
  edit: string = "";
  delete: string = "";
  modalReference: NgbModalRef;
  item: BedSpecificationModel;
  isApiInProgress: boolean = false;
  specificationData: CommonDropdownModel[] = [];

  constructor(
    private BedSpecificationService: BedSpecificationService,
    private router: Router,
    private commonmethod: CommonMethod,
    private bedmasterService: BedmasterService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new BedSpecificationModel();
    }

    /*this.bedmasterService.fetch_Enum('BedSpecificationType').then((response) => {
      this.specificationData = response;
    });*/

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
          this.BedSpecificationService.getBedmasters(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: BedSpecificationModel) => {
                    const specificationinfo = this.specificationData.find(
                      (x) => x.id === element.bedSpecificationType
                    );
                    if (specificationinfo) {
                      element.bedSpecificationName =
                        specificationinfo.displayName;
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

  /*private prepareDataSource() {
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
        this.BedSpecificationService
          .getBedmasters(filter, selectedId)
          .then((response: any) => {
            resolve(response);
          })
          .catch((reason) => {
            reject(reason);
          });
      })
    );
  }*/

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.bedmasterService.fetch_Enum("BedSpecificationType"),
      ]).then(function (response: any) {
        current.specificationData = response[0];
        resolve(response);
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
    if (event.columnName === "bedSpecificationType") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.View",
      //title: "View",//this.translationService.translate("Common.View"),
      click: (row: any) => {
        // this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
    {
      icon: "edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Delete",
      // title: this.delete = this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        //this.deleteItem(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
  ];

  create() {
    // this.router.navigate(["ipdservice/bedmaster/create"]);
    this.item = new BedSpecificationModel();
    this.Modalpopup();
  }

  redirectToEdit(row: BedSpecificationModel) {
    // this.router.navigate(["ipdservice/bedmaster/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.BedSpecificationService.remove(id).then((response) => {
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
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === 'A') {
      event.preventDefault();
      this.create();
    }
  }
}
