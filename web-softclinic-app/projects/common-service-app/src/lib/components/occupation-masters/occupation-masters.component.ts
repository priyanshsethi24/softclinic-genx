import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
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
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { OccupaionMasterModel } from "../../models/occupation-master-mode";
import { OccupationMasterService } from "../../services/occupation-master-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";

@Component({
  selector: "cmn-occupation-masters",
  templateUrl: "./occupation-masters.component.html",
  styleUrls: ["./occupation-masters.component.scss"],
})
export class OccupationMastersComponent implements OnInit {
  @Input() tableListName: string = "OccupationMaster-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  datasource = new MatTableDataSource<OccupaionMasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: OccupaionMasterModel;

  modalReference: NgbModalRef;

  constructor(
    private occupationMasterService: OccupationMasterService,
    private router: Router,
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new OccupaionMasterModel();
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
          this.occupationMasterService
            .getOccupationMasters(filter, selectedId)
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
      label: "OccupationMaster.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "OccupationMaster.Name",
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
    //this.router.navigate(["generalmaster/occupation/create"]);
    this.item = new OccupaionMasterModel();
    this.Modalpopup();
  }

  redirectToEdit(row: OccupaionMasterModel) {
    //this.router.navigate(["generalmaster/occupation/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.occupationMasterService.remove(id).then((response) => {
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
