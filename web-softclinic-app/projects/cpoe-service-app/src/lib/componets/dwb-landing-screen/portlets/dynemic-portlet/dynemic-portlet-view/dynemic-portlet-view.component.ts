import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SentenceBuilderService } from '../../../../../services/sentence-builder-service';
import { CommonDropdownModel, CommonMethod, ResourceTranslationService } from 'pck-general-components';
import { PatientConsultationSoapNotesService } from '../../../../../services/patient-consultation-soap-notes-service';
import { NotesQuestionnaireService } from '../../../../../services/notes-questionnaire-service';
import { DatePipe } from '@angular/common';
import { TemplatesectionService } from '../../../../../services/templatesection-service';
import { SubjectiveObjectiveService } from '../../../../../services/subjective-objective-service';

@Component({
  selector: 'cpoe-dynemic-portlet-view',
  templateUrl: './dynemic-portlet-view.component.html',
  styleUrls: ['./dynemic-portlet-view.component.scss']
})
export class DynemicPortletViewComponent implements OnInit {
  portletId: string;
  @Input() questionAnswerData: any;
  @Output() closeModal = new EventEmitter<any>();
  @Input() patientId: any;
  soapNoteData: any[] = [];
  portletDetails: any[] = [];
  dynamicPortletData: any;
  allTaxes: any[] = []
  allListValues: any[] = [];
  allDateValue: any[] = [];
  allDrawingAns: any[] = [];
  multipleAns: any[] = [];
  questionList: CommonDropdownModel[] = [];
  dynemicvalues: any[] = [];
  multipleCount: number = 0;
  textCount: number = 0;
  calenderCount: number = 0;
  quetionsDataCount: number = 0;
  hideHistory: boolean = false;

  constructor(public sentenceBuilderService: SentenceBuilderService,
    private patientConsultationService: PatientConsultationSoapNotesService,
    public notesQuestionnaireService: NotesQuestionnaireService,
    public datepipe: DatePipe,
    public commonmethod: CommonMethod,
    public templatesectionService: TemplatesectionService,
    public subjectiveObjectiveService: SubjectiveObjectiveService,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit(): void {
    this.notesQuestionnaireService.fetchOdata("", "").then((response: any) => {
      this.questionList = response.value;
    });
    this.patientConsultationService.getSoapNoteListByPatient(this.patientId).then((response) => {
      this.soapNoteData = response;
      console.log(this.soapNoteData)
      if(this.soapNoteData.length <= 0) {
        this.hideHistory = true;
      }
      else {
        this.hideHistory = false;
      }
      var consultationIds = this.soapNoteData.map(x => x.id);
      this.patientConsultationService.getPortletDeatils(consultationIds).then((details) => {
        this.portletDetails.push(details.body);
      }).then(() => {
        const template = this.questionAnswerData.find((x) => x.templateTitle);
        this.patientConsultationService.portletId.subscribe(value => {
          var datas = value;
          var details = datas.split('dy-');
          this.portletId = details[1];
        });
        var datas: any[] = [];
        var value: any;
        this.portletDetails.forEach((portData) => {
          portData.forEach((portlets) => {
            this.dynamicPortletData = JSON.parse(portlets.dynemicPortletValue);
            datas.push(this.dynamicPortletData);
          });
          value = datas;
          if(value.length >= 1) {
            this.sentenceBuilderService.getbysectionorblockid(this.portletId, template.templateTitle)
              .then((responseSentence) => {
                this.questionAnswerData = [...new Map(responseSentence.map(item => [item['question'], item])).values()];
                if(this.questionAnswerData.length > 0) {
                  this.questionAnswerData.forEach(element => {
                    if (value.length === 0) {
                      element.sentenceToAppears.sort((a, b) => a.srno - b.srno);
                      element.sentenceToAppears.forEach(answerStatus => {
                        answerStatus.checked = false;
                        answerStatus.sentenceToAppearChildren.sort((a, b) => a.srno - b.srno);
                        answerStatus.sentenceToAppearChildren.forEach(subAnswerStatus => {
                          subAnswerStatus.checked = false;
                        });
                      });
                    }
                    element.notesQuestionnaire.forEach(elementNotesQue => {
                      elementNotesQue.answerResponseDetails.sort((a, b) => a.sno - b.sno);
                      elementNotesQue.answerResponseDetails.forEach(elementChildResponseDetail => {
                        elementChildResponseDetail.childResponseDetail.sort((a, b) => a.sno - b.sno);
                      });
                      if(elementNotesQue.responseListValues != null) {
                        if(elementNotesQue.responseListValues === 'YESNO') {
                          element.sentenceToAppears.push('Yes');
                          element.sentenceToAppears.push('No');
                        }
                        else if(elementNotesQue.responseListValues === 'TRUEFALSE') {
                          element.sentenceToAppears.push('True');
                          element.sentenceToAppears.push('False');
                        }
                        else if(elementNotesQue.responseListValues === 'POSITIVENEGATIVE') {
                          element.sentenceToAppears.push('Positive');
                          element.sentenceToAppears.push('Negative');
                        }
                        else {
                          element.sentenceToAppears.push('Normal');
                          element.sentenceToAppears.push('Abnormal');
                        }
                      }
                      if(value.length > 0) {
                        this.questionList.forEach((que) => {
                          value.forEach((val) => {
                            val.forEach((queVal) => {
                              if(que.id === queVal.question) {
                                queVal.question = que.displayName;
                              }
                            })
                          });
                        });
                        //"MULTIPLEANSWERS"
                        if(elementNotesQue.responseType === "MULTIPLEANSWERS" && this.multipleCount == 0) {
                          this.multipleCount = 1;
                          portData.forEach((portlets) => {
                            this.soapNoteData.forEach((soap) => {
                              if(portlets.patientConsultationSoapNotesId === soap.id && portlets.portletId === this.portletId) {
                                let date = soap.soapNotesDate;
                                let time = date.split('T');
                                let dateAndTime = time[0] + "/" + soap.soapNotesTime;
                                this.multipleAns.push({ DateTime: dateAndTime });
                                let dataToDynemic = JSON.parse(portlets.dynemicPortletValue);
                                this.dynemicvalues = dataToDynemic;
                                var ans = dataToDynemic.filter(x => x.answer != null && x.answer.length > 0);
                                var found = this.dynemicvalues
                                  .filter(x => x.sentenceToAppears.some(y => y.checked))
                                  .map(x => ({
                                    ...x,
                                    sentenceToAppears: x.sentenceToAppears.filter(y => y.checked)
                                  }));
                                found.forEach((que) => {
                                  this.questionList.forEach((queList) => {
                                    if(que.question === queList.id) {
                                      this.quetionsDataCount = 1;
                                      var questions = queList.name;
                                      var datas = que.sentenceToAppears;
                                      this.multipleAns.push({ Question: questions, Answer: datas });
                                    }
                                  });
                                  var child = que.sentenceToAppears
                                    .filter(x => x.sentenceToAppearChildren.some(y => y.checked))
                                    .map(x => ({
                                      ...x,
                                      sentenceToAppearChildren: x.sentenceToAppearChildren.filter(y => y.checked)
                                    }));
                                  if(child) {
                                    child.forEach((res) => {
                                      this.multipleAns.push({ ChildItem: res.sentenceToAppearChildren });
                                    })
                                  }
                                });
                                if(ans && ans.length > 0) {
                                  ans.forEach((que) => {
                                    this.questionList.forEach((queList) => {
                                      if(que.question === queList.id) {
                                        var questions = queList.name;
                                        var ans = que.answer;
                                        this.multipleAns.push({ TxtData: questions, TxtAnswer: ans });
                                      }
                                    });
                                  });
                                }
                              }
                            });
                          });
                        }

                        //"TEXT"
                        if(elementNotesQue.responseType === "TEXT" && this.textCount == 0) {
                          this.textCount = 1;
                          portData.forEach((portlets) => {
                            this.soapNoteData.forEach((soap) => {
                              if(portlets.patientConsultationSoapNotesId === soap.id && portlets.portletId === this.portletId) {
                                let date = soap.soapNotesDate;
                                let time = date.split('T');
                                let dateAndTime = time[0] + "/" + soap.soapNotesTime;

                                // this.allTaxes.push({ DateTime: dateAndTime });
                                var dataToDynemic = JSON.parse(portlets.dynemicPortletValue);
                                dataToDynemic.forEach((queVal) => {
                                  this.questionList.forEach((que) => {
                                    if(queVal.question === que.id) {
                                      var questions = que.displayName;
                                      var ans = queVal.answer;
                                      this.allTaxes.push({ Question: questions, Answer: ans, DateTime: dateAndTime });
                                    }
                                  })
                                });
                              }
                            });
                          });
                          this.allTaxes.sort((a, b) => {
                            let dateA = new Date(a.DateTime);
                            let dateB = new Date(b.DateTime);
                            return dateB.getTime() - dateA.getTime();
                          });
                        }

                        if(elementNotesQue.responseType === "CALENDAR" && this.calenderCount == 0) {
                          this.calenderCount = 1;
                          portData.forEach((portlets) => {
                            this.soapNoteData.forEach((soap) => {
                              if(portlets.patientConsultationSoapNotesId === soap.id && portlets.portletId === this.portletId) {
                                let date = soap.soapNotesDate;
                                let time = date.split('T');
                                let dateAndTime = time[0] + "/" + soap.soapNotesTime;
                                var dataToDynemic = JSON.parse(portlets.dynemicPortletValue);
                                this.allDateValue.push({ DateTime: dateAndTime, Answer: dataToDynemic[0].answer });
                                return;
                              }
                            });
                          });
                        }

                        value.forEach((ans) => {
                          ans.forEach((data) => {
                            if ((data.question === elementNotesQue.displayName) && elementNotesQue.responseType === "LISTOFVALUES") {
                              element.answer = ans.find(x => x.question === elementNotesQue.displayName).answer;
                              this.allListValues.push(element.answer)
                            }
                          })
                        });
                        //"DRAWINGPAD"
                        // value.forEach((ans) => {
                        //   ans.forEach((data) => {
                        //     if ((data.question === elementNotesQue.displayName) && elementNotesQue.responseType === "DRAWINGPADSMALL") {
                        //       element.answer = ans.find(x => x.question === elementNotesQue.displayName).answer;
                        //       this.allDrawingAns.push(element.answer);
                        //     }
                        //   })
                        // });

                        // value.forEach((ans) => {
                        //   ans.forEach((data) => {
                        //     if ((data.question === elementNotesQue.displayName) && elementNotesQue.responseType === "DRAWINGPADMEDIUM") {
                        //       element.answer = ans.find(x => x.question === elementNotesQue.displayName).answer;
                        //       this.allDrawingAns.push(element.answer);
                        //     }
                        //   })
                        // });

                        // value.forEach((ans) => {
                        //   ans.forEach((data) => {
                        //     if ((data.question === elementNotesQue.displayName) && elementNotesQue.responseType === "DRAWINGPADLARGE") {
                        //       element.answer = ans.find(x => x.question === elementNotesQue.displayName).answer;
                        //       this.allDrawingAns.push(element.answer);
                        //     }
                        //   })
                        // });
                      }
                      else {
                        element.answer = [];
                      }
                    });
                  });
                }
              });
          }
        });
      });
    });
  }

  private backToList() {
    this.closeModal.emit();
  }


  onBackClick() {
    this.backToList();
  }
}
