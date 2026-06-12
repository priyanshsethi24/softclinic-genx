import { DatePipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonMethod,
  ResourceTranslationService,
  FormValidationService,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { PatientAllergyModel } from "../../models/patient-allergy-model";
import { AllergenService } from "../../services/allergen-service";
import { AllegrycategoryServices } from "../../services/allergycategory-service";
import { PatientAllergyService } from "../../services/patient-allergy-service";
import { ReactionmasterService } from "../../services/reactionmaster-service";
import { SeverityService } from "../../services/severity.service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "cpoe-patient-allergy-details",
  templateUrl: "./patient-allergy-details.component.html",
  styleUrls: ["./patient-allergy-details.component.scss"],
})
export class PatientAllergyDetailsComponent implements OnInit, OnChanges {
  @Input() tableListName: string = "Patient-Allergy-Details-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  datasource = new MatTableDataSource<PatientAllergyModel>([]);
  HasMasterDataAlreadyFetched: boolean = false;
  @Input() latestItemList;
  @Input() finalList;
  @Output() onAllergyEdit = new EventEmitter<PatientAllergyModel>();
  @Output() onAllergyView = new EventEmitter<PatientAllergyModel>();
  @Output() onAllergyResolved = new EventEmitter<PatientAllergyModel>();
  @Output() onAllergyDelete = new EventEmitter<number>();
  item: PatientAllergyModel[] = [];
  tempItem: PatientAllergyModel[] = [];
  selectedCodeId: string = "";
  selectedNameId: string = "";
  terminology: string = "";
  allergen: string = "";
  allergyCategory: string = "";
  reactions: string = "";
  severity: string = "";
  diagnosisStatus: string;
  status: string;
  recoredby: string = "";
  recorededByDateTime: Date;
  modifiedBy: string = "";
  modifiedDateTime: Date;
  informationSource: string = "";

  filterallow: boolean = false;
  allergyCategorylist: CommonDropdownModel[] = [];
  allergyData: CommonDropdownModel[] = [];
  terminologylist: CommonDropdownModel[] = [];
  severitylist: CommonDropdownModel[] = [];
  recoredbylist: CommonDropdownModel[] = [];
  modifiedBylist: CommonDropdownModel[] = [];
  modifiedBylistTemp: CommonDropdownModel[] = [];
  onsetdatetypelist: CommonDropdownModel[] = [];
  informationSourcelist: CommonDropdownModel[] = [];
  reactionDataList: CommonDropdownModel[] = [];
  onsetTypeData: CommonDropdownModel[] = [];
  allergenDataList: CommonDropdownModel[] = [];
  DiagnosisStatus: CommonDropdownModel[] = [];
  Status: CommonDropdownModel[] = [];
  durationData: CommonDropdownModel[] = [];
  reactionData: CommonDropdownModel[] = [];

  @Input() showCreateButton: boolean = true;
  @Input() showActionColumn: boolean = true;
  @Input() showLinkColumn: boolean = false;
  @Input() refreshlistCompFlag: boolean = false;
  @Output() onAllergenSelect = new EventEmitter<any>();
  modalReference: NgbModalRef;
  resolved: string = "";
  edit: string = "";
  deleted: string = "";

  public refreshComponent() {
    console.log("table refreshed +++++++++++++++");
    this.tableComponent.refresh();
  }

  constructor(
    private router: Router,
    private patientAllergyService: PatientAllergyService,
    private allegrycategoryServices: AllegrycategoryServices,
    private sharedservice: SharedService,
    private severityService: SeverityService,
    private allergenService: AllergenService,
    private reactionmasterService: ReactionmasterService,
    private formValidationService: FormValidationService,
    private datepipe: DatePipe,
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}
  ngOnChanges(): void {}

  ngOnInit() {
    console.log("finalList :" + this.finalList);
    this.prepareDataSource();

    // this.tableComponent.refresh();
  }
  // private prepareDataSource() {
  //   this.item = this.finalList
  //   this.tableComponent.bind((filter) =>
  //     new Promise((resolve, reject) => {
  //       this.BindMasterData().then(() => {
  //         this.item.forEach((element: PatientAllergyModel) => {
  //           const allergen = this.allergyCategorylist.find(x => x.id == element.allergyCategory);
  //           if(allergen) {
  //             element.allergyCategoryName = allergen.displayName
  //           }
  //           const allergenName = this.allergyData.find(x => x.id == element.allergen);
  //           if(allergenName) {
  //             element.allergenName = allergenName.displayName
  //           }
  //           const reactionData = this.reactionData.find(x => x.id == element.reactions);
  //           if(reactionData) {
  //             element.reactionsName = reactionData.displayName
  //           }
  //           if(element.duration) {
  //             const durationData = this.durationData.find(x => x.id == element.duration);
  //             if(durationData) {
  //               element.durationName = durationData.displayName
  //             }
  //           }
  //           const severitylist = this.severitylist.find(x => x.id == element.severity);
  //           if(severitylist) {
  //             element.severityName = severitylist.displayName
  //           }
  //           const DiagnosisStatus = this.DiagnosisStatus.find(x => x.id == element.diagnosisStatus);
  //           if(DiagnosisStatus) {
  //             element.diagnosisStatusName = DiagnosisStatus.displayName
  //           }
  //           const onsetTypeData = this.onsetTypeData.find(x => x.id == element.onSetDateType);
  //           if(onsetTypeData) {
  //             element.onSetDateTypeName = onsetTypeData.displayName
  //           }
  //           if(element.modifiedBy) {
  //             const modifiedBylist = this.modifiedBylist.find(x => x.id == element.modifiedBy);
  //             if(modifiedBylist) {
  //               element.modifiedByName = modifiedBylist.displayName
  //             }
  //           }
  //           const recoredbylist = this.recoredbylist.find(x => x.id == element.recoredby);
  //           if(recoredbylist) {
  //             element.recoredbyName = recoredbylist.displayName
  //           }
  //           const informationSourcelist = this.informationSourcelist.find(x => x.id == element.informationSource);
  //           if(informationSourcelist) {
  //             element.informationSourceName = informationSourcelist.displayName
  //           }
  //           if(element.modifiedDateTime != "01-01-0001 00:00:00") {
  //             element.modifiedDateTimeDisplay = this.datepipe.transform(new Date(element.modifiedDateTime), this.common.dateTimepipeFormat);
  //           } else {
  //             element.modifiedDateTime = "";
  //           }
  //           if(element.recorededByDateTime) {
  //             element.recorededByDateTimeDisplay = this.datepipe.transform(new Date(element.recorededByDateTime), this.common.dateTimepipeFormat);
  //           }
  //         });
  //       });
  //       resolve(this.item);
  //     })
  //   );
  //   this.tableComponent.refresh();
  // }

  public prepareDataSource() {
    this.item = this.finalList;
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(async () => {
              if (this.finalList.appointmentId && this.finalList.patientId) {
                await this.sharedservice
                  .getcheckoldAllergiesPatientIdVisitNumber(
                    filter,
                    this.finalList.patientId,
                    this.finalList.appointmentId,
                    ""
                  )
                  .then((response: any) => {
                    if (response.body.length > 0) {
                      if (response.body.length > 1) {
                        var _index = response.body.findIndex(
                          (x) =>
                            x.allergen ==
                              "00000000-0000-0000-0000-000000000000" &&
                            x.freeText == false
                        );
                        if (_index != -1) {
                          response.body.splice(_index, 1);
                        }
                      }
                      response.body.forEach((element: PatientAllergyModel) => {
                        const allergen = this.allergyCategorylist.find(
                          (x) => x.id == element.allergyCategory
                        );
                        if (allergen) {
                          element.allergyCategoryName = allergen.displayName;
                        } else {
                          element.allergyCategoryName = "";
                        }
                        if (
                          element.allergen ===
                          "00000000-0000-0000-0000-000000000000"
                        ) {
                          element.allergenName = "";
                          if (element.name != null) {
                            element.allergenName = element.name;
                          }
                        } else {
                          const allergenName = this.allergyData.find(
                            (x) => x.id == element.allergen
                          );
                          element.allergenName = allergenName.displayName;
                        }

                        const reactionData = this.reactionData.find(
                          (x) => x.id == element.reactions
                        );
                        if (reactionData) {
                          element.reactionsName = reactionData.displayName;
                        }

                        if (element.duration) {
                          const durationData = this.durationData.find(
                            (x) => x.id == element.duration
                          );
                          if (durationData) {
                            element.durationName = durationData.displayName;
                            element.durationName =
                              element.onSet + " " + durationData.displayName;
                          }
                        }

                        const severitylist = this.severitylist.find(
                          (x) => x.id == element.severity
                        );
                        if (severitylist) {
                          element.severityName = severitylist.displayName;
                        }
                        const DiagnosisStatus = this.DiagnosisStatus.find(
                          (x) => x.id == element.diagnosisStatus
                        );
                        if (DiagnosisStatus) {
                          element.diagnosisStatusName =
                            DiagnosisStatus.displayName;
                        }
                        const Status = this.Status.find(
                          (x) => x.id == element.status
                        );
                        if (Status) {
                          element.status = Status.displayName;
                        }
                        const onsetTypeData = this.onsetTypeData.find(
                          (x) => x.id == element.onSetDateType
                        );
                        if (onsetTypeData) {
                          element.onSetDateTypeName = onsetTypeData.displayName;
                        }
                        if (element.modifiedBy) {
                          const modifiedBylist = this.modifiedBylist.find(
                            (x) => x.id == element.modifiedBy
                          );
                          if (modifiedBylist) {
                            element.modifiedByName = modifiedBylist.displayName;
                          }
                        }
                        const recoredbylist = this.recoredbylist.find(
                          (x) => x.id == element.recoredby
                        );
                        if (recoredbylist) {
                          element.recoredbyName = recoredbylist.displayName;
                        }
                        const informationSourcelist =
                          this.informationSourcelist.find(
                            (x) => x.id == element.informationSource
                          );
                        if (informationSourcelist) {
                          element.informationSourceName =
                            informationSourcelist.displayName;
                        }
                        if (
                          element.modifiedDateTime != "01-01-0001 00:00:00" &&
                          element.modifiedDateTime != null
                        ) {
                          element.modifiedDateTimeDisplay =
                            this.datepipe.transform(
                              new Date(element.modifiedDateTime),
                              this.common.datepipeFormat
                            );
                        } else {
                          element.modifiedDateTime = "";
                          element.modifiedDateTimeDisplay = "";
                        }
                        if (element.recorededByDateTime) {
                          element.recorededByDateTimeDisplay =
                            this.datepipe.transform(
                              new Date(element.recorededByDateTime),
                              this.common.datepipeFormat
                            );
                        }
                        if (element.resolvedDate) {
                          element.resolvedDateDisplay = this.datepipe.transform(
                            new Date(element.resolvedDate),
                            this.common.datepipeFormat
                          );
                        }

                        if (element.onsetdate) {
                          element.onsetdate = this.datepipe.transform(
                            new Date(element.onsetdate),
                            this.common.datepipeFormat
                          );
                        }
                      });
                    }
                    this.item = response.body;
                    resolve(response.body);
                  })
                  .catch((reason) => {
                    reject(reason);
                  });
              }
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
    this.tableComponent.refresh();
  }

  onBackClick() {}
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "allergenName") {
      if (selectedColumn) this.allergen = selectedColumn.id;
      else this.allergen = "";
    }
    if (event.columnName === "allergyCategoryName") {
      if (selectedColumn) this.allergyCategory = selectedColumn.id;
      else this.allergyCategory = "";
    }
    if (event.columnName === "reactionsName") {
      if (selectedColumn) this.reactions = selectedColumn.id;
      else this.reactions = "";
    }
    if (event.columnName === "severityName") {
      if (selectedColumn) this.severity = selectedColumn.id;
      else this.severity = "";
    }
    if (event.columnName === "diagnosisStatusName") {
      if (selectedColumn) this.diagnosisStatus = selectedColumn.id;
      else this.diagnosisStatus = "";
    }
    if (event.columnName === "status") {
      if (selectedColumn) this.status = selectedColumn.id;
      else this.status = "";
    }
    if (event.columnName === "recoredbyName") {
      if (selectedColumn) this.recoredby = selectedColumn.id;
      else this.recoredby = "";
    }
    if (event.columnName === "modifiedByName") {
      if (selectedColumn) this.modifiedBy = selectedColumn.id;
      else this.modifiedBy = "";
    }
    if (event.columnName === "informationSourceName") {
      if (selectedColumn) this.informationSource = selectedColumn.id;
      else this.informationSource = "";
    }

    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.View",
      // title: this.edit = this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Common.Resolved",
      /// title: this.resolved = this.translationService.translate("Common.Resolved"),
      click: (row: any) => {
        this.redirectToResolved(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Remove",
      // title: this.deleted = this.translationService.translate("Common.Remove"),
      click: (row: any) => {
        this.deleteItem(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];
  create() {
    this.router.navigate(["cpoe/patientallergymaster/create"]);
  }
  redirectToEdit(row: PatientAllergyModel) {
    this.onAllergyEdit.emit(row);
  }
  redirectToView(row: PatientAllergyModel) {
    this.onAllergyView.emit(row);
  }
  redirectToResolved(row: PatientAllergyModel) {
    row.isResolved = true;
    this.onAllergyResolved.emit(row);
  }
  redirectToDelete(row: PatientAllergyModel) {}
  deleteItem(id: string) {
    var confirmText = this.translationService.translate("Common.AreYouSure");
    Swal.fire({
      title: "Warning",
      text: confirmText,
      icon: "question",
      cancelButtonText: "<label>No</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes Delete",
    }).then((result) => {
      if (result.value) {
        this.patientAllergyService.remove(id).then(() => {
          this.tableComponent.refresh();
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Swal.deleteresultMsg")
          );
        });
      }
    });
  }
  // deleteItem(id: string) {
  //   this.patientAllergyService.remove(id).then(() => {
  //     this.tableComponent.refresh();
  //   });
  //   this.onAllergyDelete.emit(this.tableComponent.dataSource.data.length);
  // }
  onItemSelect(row: any) {
    this.onAllergenSelect.emit(row);
  }
  CallBackOnSubmit(event) {
    this.onAllergenSelect.emit(event);
    this.modalReference.close();
  }
  public BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.severityService.fetchOdata("", ""),
        this.sharedservice.getDurationUOMList(
          "uomTypeId eq 'DURATIONPERIOD'",
          ""
        ),
        this.allegrycategoryServices.fetchOdata("", ""),
        this.patientAllergyService.fetch_Enum("DiagnosisOrProblemStatus"),
        this.patientAllergyService.fetch_Enum("OnsetDateType"),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.getNurseList(),
        this.allergenService.fetchOdata("", ""),
        this.reactionmasterService.fetchOdata("", ""),
        this.reactionmasterService.fetch_Enum(
          "DiagnosisOrProblemClassification"
        ),
      ]).then(function (response: any) {
        current.severitylist = response[0].value;
        current.durationData = response[1].value;
        current.allergyCategorylist = response[2].value;
        current.DiagnosisStatus = response[3];
        current.onsetTypeData = response[4];
        current.modifiedBylistTemp = response[5];
        current.modifiedBylist = current.modifiedBylistTemp.concat(response[6]);
        current.recoredbylist = current.modifiedBylistTemp.concat(response[6]);
        current.allergyData = response[7].value;
        current.reactionData = response[8].value;
        current.informationSourcelist = response[9];
        resolve();
      });
    });
  }
}
