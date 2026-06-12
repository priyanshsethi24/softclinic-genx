import {
  Component,
  HostListener,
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
import { NotesQuestionnaireModel } from "../../models/notes-questionnaire-model";
import { NotesQuestionnaireService } from "../../services/notes-questionnaire-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "cpoe-notes-questionnaire",
  templateUrl: "./notes-questionnaire.component.html",
  styleUrls: ["./notes-questionnaire.component.scss"],
})
export class NotesQuestionnaireComponent implements OnInit {
  isApiInProgress: boolean = false;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("datasrc", { static: true })
  datasrc: ElementRef;
  datasource = new MatTableDataSource<NotesQuestionnaireModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  responseId: string = "";
  genderID: string = "";
  HasMasterDataAlreadyFetched: boolean = false;
  genderData: CommonDropdownModel[] = [];
  edit: string = "";
  constructor(
    private notesquestionnaireservice: NotesQuestionnaireService,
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
          this.notesquestionnaireservice.fetch_Enum("AppointmentGender"),
        ]).then(function (response: any) {
          current.genderData = response[0];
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
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.notesquestionnaireservice
            .getNotesquestionnaires(filter, selectedId, this.genderID)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: NotesQuestionnaireModel) => {
                    const GENDER = this.genderData.find(
                      (x) => x.id === element.applicableGender
                    );
                    if (GENDER) {
                      element.applicableGender = GENDER.displayName;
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
    if (event.columnName === "applicableGender") {
      if (selectedColumn) this.genderID = selectedColumn.id;
      else this.genderID = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "NotesQuestionnaire.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "NotesQuestionnaire.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "NotesQuestionnaire.Gender",
      name: "gender",
      orderBy: "gender",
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
    // //   title: "Delete",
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

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    this.router.navigate(["cpoe/notesquestionnaires/create"]);
  }

  redirectToEdit(row: NotesQuestionnaireModel) {
    this.router.navigate(["cpoe/notesquestionnaires/edit", row.id]);
  }

  deleteItem(id: string) {
    this.notesquestionnaireservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
