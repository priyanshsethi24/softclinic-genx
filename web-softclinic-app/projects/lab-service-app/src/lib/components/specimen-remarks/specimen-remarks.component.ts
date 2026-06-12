import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { SpecimenRemarksModel } from "../../models/specimen-remarks-model";
import { SpecimenRemarksService } from "../../services/specimen-remarks-service";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "app-specimen-remarks",
  templateUrl: "./specimen-remarks.component.html",
  styleUrls: ["./specimen-remarks.component.scss"],
})
export class SpecimenRemarksComponent implements OnInit {
  @Input() tableListName: string = "Specimen-Remarks-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<SpecimenRemarksModel>([]);
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  edit: string = "";

  item: SpecimenRemarksModel;
  modalReference: NgbModalRef;
  isApiInProgress: boolean = false;

  constructor(
    private specimenRemarksService: SpecimenRemarksService,
    private router: Router,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new SpecimenRemarksModel();
    }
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
          this.specimenRemarksService
            .gespecimenremarkses(filter, selectedId, this.selectedStatus)
            .then((response: any) => {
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

    if (event.columnName === "statusString") {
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
      // title: this.edit = this.translationService.translate("Common.Edit"),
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
    //this.router.navigate(["laboratory/specimen-remarks/create"]);
    this.item = new SpecimenRemarksModel();
    this.Modalpopup();
  }

  redirectToEdit(row: SpecimenRemarksModel) {
    //this.router.navigate(["laboratory/specimen-remarks/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.specimenRemarksService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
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
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
  }
}
