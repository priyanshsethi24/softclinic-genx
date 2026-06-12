import {
  Component,
  HostListener,
  OnInit,
  ViewChild,
  TemplateRef,
  Input,
} from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { InvestigationResultTypeModel } from "../../models/investigation-result-type-model";
import { InvestigationResultTypeService } from "../../services/investigation-result-type-service";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "lab-investigation-result-type",
  templateUrl: "./investigation-result-type.component.html",
  styleUrls: ["./investigation-result-type.component.scss"],
})
export class InvestigationResultTypeComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Investigation-Result-Type-list";
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<InvestigationResultTypeModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  InvestigationData: CommonDropdownModel[] = [];
  edit: string = "";
  resulttypeId: string;
  modalReference: NgbModalRef;
  isApiInProgress: boolean = false;

  constructor(
    private investigationResultTypeService: InvestigationResultTypeService,
    private router: Router,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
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
          this.investigationResultTypeService
            .geinvestigationresulttypes(filter, selectedId, this.selectedStatus)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach(
                    (element: InvestigationResultTypeModel) => {
                      const invType = this.InvestigationData.find(
                        (x) => x.id === element.investigationResultType
                      );
                      if (invType) {
                        element.investigationResultType = invType.displayName;
                      }
                    }
                  );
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
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.InvestigationData || current.InvestigationData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.investigationResultTypeService.fetch_Enum(
            "InvestigationResultType"
          ),
        ]).then(function (response: any) {
          current.InvestigationData = response[0];
          resolve();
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
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "investigationResultType") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }

    if (event.columnName === "status") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    this.tableComponent.refresh();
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
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "A") {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    //this.router.navigate(["laboratory/investigation-result-type/create"]);
    this.resulttypeId = "";
    this.Modalpopup();
  }

  redirectToEdit(row: InvestigationResultTypeModel) {
    //this.router.navigate(["laboratory/investigation-result-type/edit", row.id]);
    this.resulttypeId = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.investigationResultTypeService.remove(id).then((response) => {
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
}
