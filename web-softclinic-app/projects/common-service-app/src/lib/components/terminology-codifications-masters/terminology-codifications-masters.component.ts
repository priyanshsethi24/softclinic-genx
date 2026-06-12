import {
  Component,
  OnInit,
  ViewChild,
  TemplateRef,
  Input,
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
import { Router } from "@angular/router";
import { TerminologyCodificationsMasterService } from "../../services/terminology-codifications-master-service";
import { TerminologyCodificationsMasterModel } from "../../models/terminology-codifications-master-model";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
@Component({
  selector: "cmn-terminology-codifications-masters",
  templateUrl: "./terminology-codifications-masters.component.html",
  styleUrls: ["./terminology-codifications-masters.component.scss"],
})
export class TerminologyCodificationsMastersComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Terminology-Codifications-Masters-list";

  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<TerminologyCodificationsMasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: TerminologyCodificationsMasterModel;
  modalReference: NgbModalRef;
  constructor(
    private terminologyCodificationsMasterService: TerminologyCodificationsMasterService,
    private router: Router,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new TerminologyCodificationsMasterModel();
    }
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.terminologyCodificationsMasterService
            .getTerminologyCodificationsMasters(filter, selectedId)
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
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "TerminologyCodificationsMasterModel.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "TerminologyCodificationsMasterModel.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "TerminologyCodificationsMasterModel.Status",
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

  create() {
    //this.router.navigate(["generalmaster/terminology-codification/create"]);
    this.item = new TerminologyCodificationsMasterModel();
    this.Modalpopup();
  }

  redirectToEdit(row: TerminologyCodificationsMasterModel) {
    // this.router.navigate(["generalmaster/terminology-codification/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.terminologyCodificationsMasterService.remove(id).then((response) => {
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
