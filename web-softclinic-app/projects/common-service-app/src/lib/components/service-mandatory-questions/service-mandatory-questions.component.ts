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
import { ServiceMandatoryQuestionModel } from "../../models/service-mandatory-question-model";
import { ServiceMandatoryQuestionService } from "../../services/service-mandatory-question-service";

@Component({
  selector: "cmn-service-mandatory-questions",
  templateUrl: "./service-mandatory-questions.component.html",
  styleUrls: ["./service-mandatory-questions.component.scss"],
})
export class ServiceMandatoryQuestionsComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "ServiceMandatoryQuestions-list";
  datasource = new MatTableDataSource<ServiceMandatoryQuestionModel>([]);
  selectedCodeId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  constructor(
    public translationService: ResourceTranslationService,
    private serviceMandatoryQuestionService: ServiceMandatoryQuestionService,
    private router: Router // private translationService: TranslationService, // private translation: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId;
          this.serviceMandatoryQuestionService
            .getServiceMandatoryQuestions(filter, selectedId)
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
    if (event.columnName === "Question") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "ServiceMandatoryQuestion.Question",
      name: "question",
      orderBy: "question",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    //{ label: "Status", name: "statusString", visible: true, orderBy: "", cssClass: "col-md-12 col-sm-12 col-xl-4", isDetail: true, isDefaultColumn: false }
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
    {
      icon: "delete",
      title: "Common.Delete",
      // title: this.delete = this.translationService.translate("Common.Delete"),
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
  // ngOnInit() { }

  create() {
    this.router.navigate(["generalmaster/service-mandatory-questions/create"]);
  }

  redirectToEdit(row: ServiceMandatoryQuestionModel) {
    this.router.navigate([
      "generalmaster/service-mandatory-questions/edit",
      row.id,
    ]);
  }

  deleteItem(id: string) {
    this.serviceMandatoryQuestionService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
