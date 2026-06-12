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
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { AdditiveFixativeService } from "../../services/additive-fixative-service";
import { Router } from "@angular/router";
import { AdditiveFixativeModel } from "../../models/additive-fixative-model";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "lab-additive-fixative",
  templateUrl: "./additive-fixative.component.html",
  styleUrls: ["./additive-fixative.component.scss"],
})
export class AdditiveFixativeComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Additive-Fixative-list";

  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<AdditiveFixativeModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  selectedType: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: AdditiveFixativeModel;
  modalReference: NgbModalRef;
  isApiInProgress: boolean = false;

  constructor(
    public translationService: ResourceTranslationService,
    private additiveFixativeService: AdditiveFixativeService,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private router: Router,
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
          this.additiveFixativeService
            .geadditivefixatives(
              filter,
              selectedId,
              this.selectedStatus,
              this.selectedType,
            )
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
      if (selectedColumn)
        this.selectedType = selectedColumn["additiveFixativeType"];
      else this.selectedType = "";
    }
    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AdditiveFixative.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "AdditiveFixative.Title",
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
    /*{
       icon: "delete",
       // title: "Delete",
       title: this.delete = this.translationService.translate("Common.Delete"),
       click: (row: any) => {
         this.deleteItem(row.id);
       },
       checkActionEnabled: false,
       enabled: (row: any) => {
         return true;
       },
    },*/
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
    //this.router.navigate(["laboratory/additive-fixative/create"]);
    this.item = new AdditiveFixativeModel();
    this.Modalpopup();
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "A") {
      event.preventDefault();
      this.create();
    }
  }

  redirectToEdit(row: AdditiveFixativeModel) {
    //this.router.navigate(["laboratory/additive-fixative/edit", row.id]);
    this.item = row;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.additiveFixativeService.remove(id).then((response) => {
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
