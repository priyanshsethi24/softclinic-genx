import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  DataSource,
  SCTableComponent,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { ServiceAdditionalDocumentModel } from "../../models/service-additional-document-model";
import { ServiceAdditionalDocumentService } from "../../services/service-additional-document-service";
import { DatePipe } from "@angular/common";

@Component({
  selector: "cmn-service-additional-documents",
  templateUrl: "./service-additional-documents.component.html",
  styleUrls: ["./service-additional-documents.component.scss"],
})
export class ServiceAdditionalDocumentsComponent {
  @Input() tableListName: string = "Service-Additional-Documents-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<ServiceAdditionalDocumentModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";

  constructor(
    public translationService: ResourceTranslationService,
    private serviceAdditionalDocumentService: ServiceAdditionalDocumentService,
    public datepipe: DatePipe,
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
          this.serviceAdditionalDocumentService
            .getServiceAdditionalDocuments(filter, selectedId)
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
    if (event.columnName === "InstructionSheetNo") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "Documentation") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    // {
    //   label: "ServiceName",
    //   name: "serviceName",
    //   orderBy: "serviceName",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "ServiceAdditionalDocument.InstructionSheetNo",
      name: "instructionSheetNo",
      orderBy: "instructionSheetNo",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceAdditionalDocument.Documentation",
      name: "documentation",
      orderBy: "documentation",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceAdditionalDocument.WebLink",
      name: "webLink",
      orderBy: "webLink",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceAdditionalDocument.InactivationDate",
      name: "inactivationDate",
      orderBy: "inactivationDate",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceAdditionalDocument.InactivationFromDateTime",
      name: "inactivationFromDateTime",
      orderBy: "inactivationFromDateTime",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceAdditionalDocument.InactivationBy",
      name: "inactivationById",
      orderBy: "inactivationById",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ServiceAdditionalDocument.InactivationRemarks",
      name: "inactivationRemarks",
      orderBy: "inactivationRemarks",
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
    {
      icon: "delete",
      title: "Common.Delete",
      //title: this.delete = this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteItem(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "Common.Print",
      // title: this.print = this.translationService.translate("Common.Print"),
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  create() {
    this.router.navigate(["generalmaster/service-additional-documents/create"]);
  }

  redirectToEdit(row: ServiceAdditionalDocumentModel) {
    this.router.navigate([
      "generalmaster/service-additional-documents/edit",
      row.id,
    ]);
  }

  deleteItem(id: string) {
    this.serviceAdditionalDocumentService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
