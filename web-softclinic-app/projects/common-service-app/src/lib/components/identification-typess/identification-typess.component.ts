import {
  Component,
  OnInit,
  ViewChild,
  TemplateRef,
  Inject,
  Input,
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
import { IdentificationTypesService } from "../../services/identification-types-service";
import { Router } from "@angular/router";
import { IdentificationTypesModel } from "../../models/identification-types-model";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "cmn-identification-typess",
  templateUrl: "./identification-typess.component.html",
  styleUrls: ["./identification-typess.component.scss"],
})
export class IdentificationTypessComponent {
  @Input() tableListName: string = "Identification-Typess-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<IdentificationTypesModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedDisplaySequenceId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: IdentificationTypesModel;
  modalReference: NgbModalRef;

  constructor(
    private identificationTypesService: IdentificationTypesService,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private router: Router, // private translationService: TranslationService, // private translation: ResourceTranslationService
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
          this.identificationTypesService
            .getIdentificationTypess(
              filter,
              selectedId,
              this.selectedDisplaySequenceId
            )
            .then((response: any) => {
              resolve(response);
            })
            .catch((reason) => {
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
    if (event.columnName === "types") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "displaySequence") {
      if (selectedColumn) this.selectedDisplaySequenceId = selectedColumn.id;
      else this.selectedDisplaySequenceId = "";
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
      label: "IdentificationTypes.Types",
      name: "types",
      orderBy: "types",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "IdentificationTypes.DisplaySequence",
      name: "displaySequence",
      orderBy: "displaySequence",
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
      title: "Common.Edit",
      // title: "Edit",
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
    //this.router.navigate(["generalmaster/identification-types/create"]);
    this.item = new IdentificationTypesModel();
    this.Modalpopup();
  }

  redirectToEdit(row: IdentificationTypesModel) {
    //this.router.navigate(["generalmaster/identification-types/edit", row.id]);
    this.item = new IdentificationTypesModel();
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.identificationTypesService.remove(id).then((response) => {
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
