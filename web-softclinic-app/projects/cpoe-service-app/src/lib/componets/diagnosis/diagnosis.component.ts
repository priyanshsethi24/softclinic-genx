import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { DiagnosisModel } from "../../models/diagnosis-model";
import { DiagnosisService } from "../../services/Diagnosis-service";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "cpoe-diagnosis",
  templateUrl: "./diagnosis.component.html",
  styleUrls: ["./diagnosis.component.scss"],
})
export class DiagnosisComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Diagnosis-list";

  datasource = new MatTableDataSource<DiagnosisModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  terminologyId: string = "";
  freetext: boolean = false;
  terminologyData: CommonDropdownModel[];
  edit: string = "";
  constructor(
    private router: Router,
    private diagnosisService: DiagnosisService,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService
  ) {}

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
    }
  }

  ngOnInit() {
    this.prepareDataSource();
  }
  create() {
    this.router.navigate(["cpoe/diagnosis/create"]);
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.diagnosisService
            .getDiagnosisList(
              filter,
              selectedId,
              this.terminologyId,
              this.freetext
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: DiagnosisModel) => {
                    const Terminology = this.terminologyData.find(
                      (x) => x.id === element.terminologyId
                    );
                    if (Terminology) {
                      element.terminologyName = Terminology.displayName;
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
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
    if (
      event.columnName === "displayName" ||
      event.columnName === "description" ||
      event.columnName === "alias" ||
      event.columnName === "remark" ||
      event.columnName === "sensitive" ||
      event.columnName === "notifiable"
    ) {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "terminologyName") {
      if (selectedColumn) this.terminologyId = selectedColumn.id;
      else this.terminologyId = "";
    }
    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.terminologyData || current.terminologyData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getTerminologyNamespce("", "name,displayName,id"),
        ]).then(function (response: any) {
          current.terminologyData = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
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
      label: "Diagnosis.Terminology",
      name: "terminologyName",
      orderBy: "terminologyName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Diagnosis.HierarchyLevel",
      name: "hierarchyLevel",
      orderBy: "hierarchyLevel",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Diagnosis.Description",
      name: "description",
      orderBy: "description",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Diagnosis.Alias",
      name: "alias",
      orderBy: "alias",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Diagnosis.Remark",
      name: "remark",
      orderBy: "remark",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Diagnosis.Sensitive",
      name: "sensitive",
      orderBy: "sensitive",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Diagnosis.Notifiable",
      name: "notifiable",
      orderBy: "notifiable",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "status",
      orderBy: "status",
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
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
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
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];

  redirectToEdit(row: DiagnosisModel) {
    this.router.navigate(["cpoe/diagnosis/edit", row.id]);
  }

  deleteItem(id: string) {
    this.diagnosisService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
