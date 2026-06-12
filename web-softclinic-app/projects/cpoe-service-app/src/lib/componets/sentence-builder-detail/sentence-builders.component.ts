import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableColumn,
  TableActionColumn,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { SentencebuilderModel } from "../../models/sentencebuilder-model";
import { Router } from "@angular/router";
import { SentenceBuilderService } from "../../services/sentence-builder-service";
import { SharedService } from "../../services/shared.service";
import { SoapnotestamplateService } from "../../services/soapnotestamplate-service";
import { SoapnotestamplateModel } from "../../models/soapnotestamplate-model";
import { TemplatesectionService } from "../../services/templatesection-service";
import { NotesQuestionnaireService } from "../../services/notes-questionnaire-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cpoe-sentence-builders",
  templateUrl: "./sentence-builders.component.html",
  styleUrls: ["./sentence-builders.component.scss"],
})
export class SentenceBuildersComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input()
  tableListName: string = "Sentence-Builders-list";

  datasource = new MatTableDataSource<SentencebuilderModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  selectedTemplateTitle: string = "";
  selectedSectionOrBlock: string = "";
  selectedQuestion: string = "";
  HasMasterDataAlreadyFetched: boolean = false;
  TemplateTitleData: CommonDropdownModel[] = [];
  SectionOrBlockData: CommonDropdownModel[] = [];
  QuestionData: CommonDropdownModel[] = [];
  edit: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private sentenceBuilderService: SentenceBuilderService,
    private router: Router,
    public SharedService: SharedService,
    private soapnotestamplateService: SoapnotestamplateService,
    private templatesectionService: TemplatesectionService,
    private notesquestionnaireservice: NotesQuestionnaireService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }
  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedTemplateTitle;
          this.sentenceBuilderService
            .getSentenceBuilderMasters(
              filter,
              selectedId,
              this.selectedQuestion,
              this.selectedSectionOrBlock
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: SentencebuilderModel) => {
                    const TemplateTitleDataTemp = this.TemplateTitleData.find(
                      (x) => x.id === element.templateTitle
                    );
                    const SectionOrBlockDataTemp = this.SectionOrBlockData.find(
                      (x) => x.id === element.sectionOrBlock
                    );
                    const QuestionDataTemp = this.QuestionData.find(
                      (x) => x.id === element.question
                    );
                    if (TemplateTitleDataTemp) {
                      element.templateTitle = TemplateTitleDataTemp.name;
                    }
                    if (SectionOrBlockDataTemp) {
                      element.sectionOrBlock =
                        SectionOrBlockDataTemp.displayName;
                    }
                    if (QuestionDataTemp) {
                      element.question = QuestionDataTemp.name;
                    }
                  });
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  resolve(response);
                })
                .catch((reason) => {
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  reject(reason);
                });
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.TemplateTitleData ||
        current.TemplateTitleData.length == 0 ||
        !current.SectionOrBlockData ||
        current.SectionOrBlockData.length == 0 ||
        !current.QuestionData ||
        current.QuestionData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.soapnotestamplateService.TemplateList(),
          this.templatesectionService.fetchOdata("", ""),
          this.notesquestionnaireservice.fetchOdata("", ""),
        ]).then(function (response: any) {
          current.TemplateTitleData = response[0];
          current.SectionOrBlockData = response[1].value;
          current.QuestionData = response[2].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedTemplateTitle = selectedColumn.id;
      else this.selectedTemplateTitle = "";
    }
    if (event.columnName === "sectionOrBlock") {
      if (selectedColumn) this.selectedSectionOrBlock = selectedColumn.id;
      else this.selectedSectionOrBlock = "";
    }
    if (event.columnName === "question") {
      if (selectedColumn) this.selectedQuestion = selectedColumn.id;
      else this.selectedQuestion = "";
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
  ];
  // ngOnInit() { }

  create() {
    this.router.navigate(["cpoe/sentencebuilder/create"]);
  }

  redirectToEdit(row: SentencebuilderModel) {
    this.router.navigate(["cpoe/sentencebuilder/edit", row.id]);
  }

  deleteItem(id: string) {
    this.sentenceBuilderService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "A") {
      event.preventDefault();
      this.create();
    }
  }
}
