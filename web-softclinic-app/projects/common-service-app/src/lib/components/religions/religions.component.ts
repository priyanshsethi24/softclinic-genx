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
import { ReligionsService } from "../../services/religions-service";
import { Router } from "@angular/router";
import { ReligionsModel } from "../../models/religions-model";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "cmn-religions",
  templateUrl: "./religions.component.html",
  styleUrls: ["./religions.component.scss"],
})
export class ReligionsComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Religions-list";

  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<ReligionsModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: ReligionsModel;
  modalReference: NgbModalRef;
  constructor(
    public translationService: ResourceTranslationService,
    private religionsService: ReligionsService,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private router: Router // private translationService: TranslationService, // private translation: ResourceTranslationService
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
          this.religionsService
            .getReligionss(filter, selectedId)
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
    if (event.columnName === "religion") {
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
      label: "Religions.Religion",
      name: "religion",
      orderBy: "religion",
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
    //this.router.navigate(["generalmaster/religions/create"]);
    this.item = new ReligionsModel();
    this.Modalpopup();
  }

  redirectToEdit(row: ReligionsModel) {
    // this.router.navigate(["generalmaster/religions/edit", row.id]);
    this.item = new ReligionsModel();
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.religionsService.remove(id).then((response) => {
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
