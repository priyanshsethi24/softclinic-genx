import { Component, OnInit, Input } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { PatientConsultationSoapNotesService } from "../../../../../services/patient-consultation-soap-notes-service";
import { NotesQuestionnaireService } from "../../../../../services/notes-questionnaire-service";

@Component({
  selector: "cpoe-dynamic-portlet-view-modal",
  templateUrl: "./dynamic-portlet-view-modal.component.html",
  styleUrls: ["./dynamic-portlet-view-modal.component.css"],
})
export class DynamicPortletViewModalComponent implements OnInit {
  @Input() patientId: string;
  @Input() portletName: string;
  @Input() portletId: string;
  @Input() templateId: string;
  @Input() visitTypeId: string;
  dynamicPortletData: any;
  data: any = [];
  columnNames: any;
  questionList: any;

  constructor(
    public activeModal: NgbActiveModal,
    public patientConsultationService: PatientConsultationSoapNotesService,
    public notesQuestionnaireService: NotesQuestionnaireService
  ) {}

  ngOnInit(): void {
    this.patientConsultationService
      .getPatientPreviousVisitData(
        this.visitTypeId,
        this.templateId,
        this.portletId,
        this.patientId
      )
      .then((response) => {
        this.dynamicPortletData = response;

        if(response && response.length > 0) {
          let allDynemicData = [];
          response.forEach((item) => {
            if(item.dynemicPortletValue) {
              const dynemicData = JSON.parse(item.dynemicPortletValue);
              allDynemicData = allDynemicData.concat(dynemicData);
            }
          });

          this.data = allDynemicData;
          this.notesQuestionnaireService
            .fetchOdata("", "id,name,displayName,responseType")
            .then((response: any) => {
              this.questionList = response.value;
              if(allDynemicData.length > 0) {
                const uniqueQuestions = [
                  ...new Set(allDynemicData.map((item) => item.question)),
                ];
                const filteredQuestions = uniqueQuestions.filter(
                  (questionId) => {
                    const question = this.questionList.find(
                      (q) => q.id === questionId
                    );
                    if (!question) return true;
                    const responseType = question.responseType;
                    return (
                      responseType !== "MULTIPLEANSWERS" &&
                      responseType !== "TABLE" &&
                      !responseType?.startsWith("DRAWINGPAD")
                    );
                  }
                );
                this.columnNames = [
                  "Sr.No",
                  ...filteredQuestions.map((questionId) => {
                    const question = this.questionList.find(
                      (q) => q.id === questionId
                    );
                    return question ? question.name : questionId;
                  }),
                ];

                this.data = this.dynamicPortletData.map(
                  (responseItem, index) => {
                    const dynemicData = JSON.parse(
                      responseItem.dynemicPortletValue
                    );
                    const row = { "Sr.No": index + 1 };
                    filteredQuestions.forEach((questionId) => {
                      const question = this.questionList.find(
                        (q) => q.id === questionId
                      );
                      const columnName = question ? question.name : questionId;
                      const dataItem = dynemicData.find(
                        (d) => d.question === questionId
                      );
                      row[columnName] = dataItem ? dataItem.answer : "";
                    });
                    return row;
                  }
                );
                console.log("Final data:", this.data);
                console.log("Column names:", this.columnNames);
              }
            });
        }
      });
  }

  capitalize(s: string): string {
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  close() {
    this.activeModal.close();
  }
}
