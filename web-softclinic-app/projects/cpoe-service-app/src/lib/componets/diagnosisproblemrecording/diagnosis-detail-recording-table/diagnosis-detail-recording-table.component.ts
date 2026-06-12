import { DatePipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { DiagnosisdetailModel } from "../../../models/diagnosisdetail-model";
import { ProblemdetailModel } from "../../../models/problemdetail-model";
import { DiagnosisDetailService } from "../../../services/diagnosis-detail-service";
import { DiagnosisService } from "../../../services/Diagnosis-service";
import { PatientVitalSignRecordingAndReviewingService } from "../../../services/patient-vital-sign-recording-and-reviewing-service";
import { ProblemDetailService } from "../../../services/problem-detail-service";
import { SharedService } from "../../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import jwt_decode from "jwt-decode";

@Component({
  selector: "cpoe-diagnosis-detail-recording-table",
  templateUrl: "./diagnosis-detail-recording-table.component.html",
  styleUrls: ["./diagnosis-detail-recording-table.component.scss"],
})
export class DiagnosisDetailRecordingTableComponent implements OnInit {
  @Input() tableListName: string = "Diagnosis-Detail-Recording-table";
  @Input() item: DiagnosisdetailModel[] = [];
  @Output() onDiagnosisEdit = new EventEmitter<any>();

  @Input() itemProblemdetailModel: ProblemdetailModel =
    new ProblemdetailModel();
  @Output() onNewRowProblemDetailAdd = new EventEmitter<any>();

  @ViewChild("DiagnosistableComponent", { static: true })
  public DiagnosistableComponent: TableComponent;

  @Input() public latestItem: any;

  StageTypedata: CommonDropdownModel[] = [];
  diagnosisTypeData: CommonDropdownModel[] = [];
  classificationData: CommonDropdownModel[] = [];
  terminologyData: CommonDropdownModel[] = [];
  diagnosisData: CommonDropdownModel[] = [];
  providerData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  onsetTypeData: CommonDropdownModel[] = [];
  onsetDurationData: CommonDropdownModel[] = [];
  resolvedDurationData: CommonDropdownModel[] = [];
  HasMasterDataAlreadyFetched: boolean = false;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  patientId: string = "";
  visitNumberId: string = "";
  appointmentId: string = "00000000-0000-0000-0000-000000000000";
  visitTypeId: string = "";
  edit: string = "";
  resolve: string = "";
  view: string = "";
  filter = new Filter();
  diagnosisdetailrecordingId: string = "";

  itemProblemDetail: ProblemdetailModel = new ProblemdetailModel();

  constructor(
    private sharedservice: SharedService,
    public diagnosisDetailRecordingservice: DiagnosisDetailService,
    public diagnosisService: DiagnosisService,
    public problemDetailRecordingservice: ProblemDetailService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    private patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService
  ) {}

  ngOnInit() {
    if (this.latestItem) {
      this.visitNumberId = this.latestItem.visitNumberId;
      this.appointmentId = this.latestItem.appointmentId;
    }
    this.prepareDataSourceDiagnosis();
  }

  private BindMasterDataDiagnosis(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.HasMasterDataAlreadyFetched) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.fetch_Enum_From_CPOEService("StageType"),
          this.sharedservice.fetch_Enum_From_CPOEService("ProblemType"),
          this.sharedservice.fetch_Enum_From_CPOEService("Classification"),
          this.sharedservice.getTerminologylist("", "name,displayName,id"),
          this.sharedservice.getdoctorlist(),
          this.sharedservice.fetch_Enum_From_CPOEService("ProblemStatus"),
          this.sharedservice.fetch_Enum_From_CPOEService("OnsetDateType"),
          this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
          this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
        ]).then(function (response: any) {
          current.StageTypedata = response[0];
          current.diagnosisTypeData = response[1];
          current.classificationData = response[2];
          current.terminologyData = response[3].value;
          current.providerData = response[4];
          current.statusData = response[5];
          current.onsetTypeData = response[6];
          current.onsetDurationData = response[7].value;
          current.resolvedDurationData = response[8].value;
          resolve();
          current.HasMasterDataAlreadyFetched = true;
        });
      } else {
        resolve();
      }
    });
  }

  public prepareDataSourceDiagnosis() {
    this.DiagnosistableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterDataDiagnosis()
            .then(() => {
              this.sharedservice
                .getdiagnosiPatientIdVisitNumber(
                  filter,
                  this.latestItem.patientId,
                  this.appointmentId,
                  this.latestItem.statusDisplay
                )
                .then((response: any) => {
                  if (response.body.length > 0) {
                    var diagnosisIds = response.body
                      ? response.body.map((x) => x.diagnosisId)
                      : [];

                    this.bindiagnosisData(diagnosisIds).then(() => {
                      response.body.forEach((element: DiagnosisdetailModel) => {
                        response.createDate = this.datepipe.transform(
                          new Date(element.createDate),
                          this.common.datepipeFormat
                        );
                        element.createDate = this.datepipe.transform(
                          new Date(Date.parse(element.createDate)),
                          this.common.dateTimepipeFormat
                        );

                        const StageData = this.StageTypedata.find(
                          (x) => x.id === element.diagnosisStage
                        );
                        if (StageData) {
                          element.diagnosisStageName = StageData.displayName;
                        }

                        const TypeData = this.diagnosisTypeData.find(
                          (x) => x.id === element.diagnosisType
                        );
                        if (TypeData) {
                          element.diagnosisTypeName = TypeData.displayName;
                        }

                        const ClassificationData = this.classificationData.find(
                          (x) => x.id === element.classification
                        );
                        if (ClassificationData) {
                          element.classificationName =
                            ClassificationData.displayName;
                        }

                        const TerminologyData = this.terminologyData.find(
                          (x) => x.id === element.terminology
                        );
                        if (TerminologyData) {
                          element.terminologyName = TerminologyData.name;
                        }

                        const DiagnosisData = this.diagnosisData.find(
                          (x) => x.id === element.diagnosisName
                        );
                        if (DiagnosisData) {
                          element.diagnosisName = DiagnosisData.displayName;
                        } else {
                          element.diagnosisName = element.displayAs;
                        }

                        const ProviderData = this.providerData.find(
                          (x) => x.id === element.provider
                        );
                        if (ProviderData) {
                          element.providerName = ProviderData.name;
                        }

                        const StatusData = this.statusData.find(
                          (x) => x.id === element.problemStatus
                        );
                        if (StatusData) {
                          element.statusName = StatusData.displayName;
                        }

                        const OnsetTypeData = this.onsetTypeData.find(
                          (x) => x.id === element.onsetDateType
                        );
                        if (OnsetTypeData) {
                          element.onsetDateTypeName = OnsetTypeData.displayName;
                        }

                        const OnsetDurationData = this.onsetDurationData.find(
                          (x) => x.id === element.onsetDuration
                        );
                        if (OnsetDurationData) {
                          element.onsetDurationName = OnsetDurationData.name;
                        }

                        const ResolvedDurationData =
                          this.resolvedDurationData.find(
                            (x) => x.id === element.resolvedDuration
                          );
                        if (ResolvedDurationData) {
                          element.resolvedDurationName =
                            ResolvedDurationData.name;
                        }

                        element.onsetDurationNameDate =
                          (element.onsetDate
                            ? this.datepipe.transform(
                                new Date(element.onsetDate),
                                this.common.datepipeFormat
                              )
                            : "") +
                          " " +
                          (element.onsetDurationName
                            ? element.onsetDurationName
                            : "");
                        element.resolveDurationNameDate =
                          (element.resolvedDate
                            ? this.datepipe.transform(
                                new Date(element.resolvedDate),
                                this.common.datepipeFormat
                              )
                            : "") +
                          " " +
                          (element.resolvedDurationName
                            ? element.resolvedDurationName
                            : "");
                      });
                    });
                  }
                  this.item = response.body;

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
    this.DiagnosistableComponent.refresh();
  }

  // onNewRowDiagnosisDetailAddClick(event) {
  //   //this.itemDiagnosisdetailModel.tableComponent.refresh();
  //   // this.itemDiagnosisdetailModel.push(event);
  //   this.DiagnosistableComponent.refresh();
  // }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.View",
      //title: this.view = this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.viewItem(row);
      },
      checkActionEnabled: false,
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
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      // title: "Resolve Diagnosis",
      title: "DiagnosisRecording.ResolveDiagnosis",
      // title: this.resolve = this.translationService.translate("DiagnosisRecording.ResolveDiagnosis"),
      click: (row: any) => {
        this.resolveDiagnosis(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "DiagnosisRecording.AddProblem",
      click: (row: any) => {
        this.addtoProblem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "PointOfSale.Repeat",
      click: (row: any) => {
        this.redirectToRepeat(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Remove",
      // title: this.translationService.translate("Common.Remove"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "INACTIVE") {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "",
    //   title: "Add to Problem",
    //   click: (row: any) => {
    //     this.addToProblem(row);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    // {
    //   icon: "",
    //   title: "Add to Favourite",
    //   click: (row: any) => {
    //     this.addToFavourite(row);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // }
  ];

  addtoProblem(row: any) {
    this.itemProblemDetail.problemStatus = "ACTIVE";
    this.itemProblemDetail.classification = "MEDICAL";
    this.itemProblemDetail.provider = this.latestItem.doctorId;
    this.itemProblemDetail.display2 = "CURRENTVISITS";
    this.itemProblemDetail.freeText = false;
    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.itemProblemDetail.recordedBy = decoded.idp;

    this.itemProblemDetail.patientId = this.latestItem.patientId;
    this.itemProblemDetail.visitTypeId = this.latestItem.visitTypeId;
    this.itemProblemDetail.visitNumberId = row.visitNumberId;
    this.itemProblemDetail.appointmentId = this.appointmentId;
    this.itemProblemDetail.doctorId = this.latestItem.doctorId;
    this.itemProblemDetail.resolvedDuration = row.resolvedDuration;
    this.itemProblemDetail.onsetDate = row.onsetDate;
    this.itemProblemDetail.resolvedDate = row.resolvedDate;
    this.itemProblemDetail.onsetNumber = row.onsetNumber;

    this.itemProblemDetail.problemName = row.diagnosisName;
    this.itemProblemDetail.diagnosisId = row.diagnosisId;
    this.itemProblemDetail.diagnosisCode = row.diagnosisCode;
    this.itemProblemDetail.terminology = row.terminology;
    this.itemProblemDetail.moduleName = "Dignosis";

    this.problemDetailRecordingservice
      .create(this.itemProblemDetail)
      .then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
      });
  }

  redirectToRepeat(row: DiagnosisdetailModel) {
    row.id = undefined;
    row.code = "Auto generated";
    row.visitNumberId = this.latestItem.visitNumberId;
    row.appointmentId = this.latestItem.appointmentId;
    this.diagnosisDetailRecordingservice.create(row);
    this.formValidationService.showSuccessToast(
      this.translationService.translate("Common.SaveMsg")
    );
    this.DiagnosistableComponent.refresh();
  }
  redirectToEdit(row: DiagnosisdetailModel) {
    // this.itemDiagnosisdetailModel.forEach(s => s.iseditmode = false);
    // this.itemDiagnosisdetailModel.find(x => x == row).iseditmode = true;
    // this.onDiagnosisRecordingEdit.emit(row);
    // this.item.forEach(s => s.iseditmode = false);
    // this.item.find(x => x == row).iseditmode = true;
    this.item.find((k) => k == row).isView = false;
    this.item.find((k) => k == row).isresolve = false;
    this.item.find((x) => x == row).iseditmode = true;
    this.onDiagnosisEdit.emit(row);
  }
  deleteItem(row: DiagnosisdetailModel) {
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
        var id = row.id;
        this.diagnosisDetailRecordingservice.remove(id).then((response) => {
          this.DiagnosistableComponent.refresh();
        });
      }
    });
  }
  resolveDiagnosis(row: DiagnosisdetailModel) {
    this.item.find((k) => k == row).isView = false;
    this.item.find((k) => k == row).iseditmode = false;
    this.item.find((k) => k == row).isresolve = true;
    this.onDiagnosisEdit.emit(row);
  }
  /*addToProblem(row: DiagnosisdetailModel) {
    this.onDiagnosisEdit.emit(row);
    ////this.item.find(y => y == row).isProblem = true;
    this.problemDetailRecordingservice.create(this.itemProblemdetailModel).then(
      () => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        //this.item.push(this.itemProblemdetailModel)
        this.onNewRowProblemDetailAdd.emit(this.itemProblemdetailModel);
        //this.backToList();
      },
      // (rejected: RejectedResponse) => {
      //   this.formValidationService.BindServerErrors(this.formGroup, rejected);
      // }
    );
  }*/
  addToFavourite(row: DiagnosisdetailModel) {}
  viewItem(row: DiagnosisdetailModel) {
    this.item.find((k) => k == row).isView = true;
    this.item.find((k) => k == row).iseditmode = false;
    this.item.find((k) => k == row).isresolve = false;
    this.onDiagnosisEdit.emit(row);
  }
  bindiagnosisData(diagnosisIds): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.diagnosisService.fetchOdata(
          "id in(" + diagnosisIds + ")",
          "id,name,displayName,code,description"
        ),
      ]).then(function (response: any) {
        response[0].value.forEach((element) => {
          element.displayName = element.description +=
            "  (" + element.code + ")";
          element.name = element.description;
        });
        current.diagnosisData = response[0].value;

        resolve();
      });
    });
  }
}
