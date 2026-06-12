import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
  Input,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { DomSanitizer } from "@angular/platform-browser";
import { Router } from "@angular/router";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { DiagnosisStageModel } from "../../models/diagnosis-stage-model";
import { DiagnosisStageService } from "../../services/diagnosis-stage-service";

@Component({
  selector: "cpoe-diagnosis-stage",
  templateUrl: "./diagnosis-stage.component.html",
  styleUrls: ["./diagnosis-stage.component.scss"],
})
export class DiagnosisStageComponent implements OnInit {
  @Input() tableListName: string = "DiagnosisStage-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("datasrc", { static: true })
  datasrc: ElementRef;
  datasource = new MatTableDataSource<DiagnosisStageModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  stageId: string = "";
  stageTypeData: CommonDropdownModel[] = [];
  HasMasterDataAlreadyFetched: boolean = false;
  edit: string = "";
  constructor(
    private diagnosisStageservices: DiagnosisStageService,
    private router: Router,
    private sanitizer: DomSanitizer,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.HasMasterDataAlreadyFetched) {
        Promise.all<CommonDropdownModel[]>([
          this.diagnosisStageservices.fetch_Enum("StageType"),
        ]).then(function (response: any) {
          current.stageTypeData = response[0];
          resolve();
          current.HasMasterDataAlreadyFetched = true;
        });
      } else {
        resolve();
      }
    });
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.diagnosisStageservices
            .getDiagnosisStagemasters(filter, selectedId, this.stageId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: DiagnosisStageModel) => {
                    const StageData = this.stageTypeData.find(
                      (x) => x.id === element.stageType
                    );
                    if (StageData) {
                      element.stageType = StageData.displayName;
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  // // private prepareDataSource() {
  // //   this.tableComponent.bind((filter) =>
  // //     new Promise((resolve, reject) => {
  // //       const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId ? this.selectedNameId : this.stageId;
  // //       this.diagnosisStageservices
  // //         .getDiagnosisStagemasters(filter, selectedId)
  // //         .then((response: any) => {
  // //           resolve(response);
  // //         })
  // //         .catch((reason) => {
  // //           reject(reason);
  // //         });
  // //     })
  // //   );
  // // }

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
    if (event.columnName === "stageType") {
      if (selectedColumn) this.stageId = selectedColumn.id;
      else this.stageId = "";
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
      label: "DiagnosisStage.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "DiagnosisStage.StageType",
      name: "stageType",
      orderBy: "stageType",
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
    // // {
    // //   icon: "delete",
    // //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    // //   click: (row: any) => {
    // //     this.deleteItem(row.id);
    // //   },
    // //   checkActionEnabled: false,
    // //   enabled: (row: any) => {
    // //     return true;
    // //   },
    // // },
  ];

  create() {
    this.router.navigate(["cpoe/diagnosisstage/create"]);
  }

  redirectToEdit(row: DiagnosisStageModel) {
    this.router.navigate(["cpoe/diagnosisstage/edit", row.id]);
  }

  deleteItem(id: string) {
    this.diagnosisStageservices.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
