import { DatePipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  Filter,
  FormValidationService,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { ProblemdetailModel } from "../../../models/problemdetail-model";
import { ChiefComplaintsService } from "../../../services/chief-complaints-service";
import { DiagnosisService } from "../../../services/Diagnosis-service";
import { ProblemDetailService } from "../../../services/problem-detail-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "cpoe-problem-detail-recording-table",
  templateUrl: "./problem-detail-recording-table.component.html",
  styleUrls: ["./problem-detail-recording-table.component.scss"],
})
export class ProblemDetailRecordingTableComponent implements OnInit {
  @Input() item: ProblemdetailModel[] = [];
  @Input() itemPro: ProblemdetailModel[];
  @Output() onProblemEdit = new EventEmitter<any>();
  @Output() resolveProblemrow = new EventEmitter<any>();
  @Output() onView = new EventEmitter<any>();
  @Input() patientId: string = "";
  @Input() visitNumberId: string;
  @Input() appointmentid: string;
  @Input() visitTypeId: string;
  @ViewChild("problemlistTable", { static: true })
  public problemtableComponent: TableComponent;
  @Input() tableListName: string = "Problem-Detail-Recording-Table-list";
  consultingdoctorData: CommonDropdownModel[] = [];
  problemstatusData: CommonDropdownModel[] = [];
  @Input() data: any = [];
  @Input() LatestitemFinal: any;
  public statusFilter: string = "";
  onsetdatetypeData: CommonDropdownModel[] = [];
  lateralityData: CommonDropdownModel[] = [];
  confirmationData: CommonDropdownModel[] = [];
  providerData: CommonDropdownModel[] = [];
  durationData: CommonDropdownModel[] = [];
  classificationData: CommonDropdownModel[] = [];
  terminologyData: CommonDropdownModel[] = [];
  resolvedDurationData: CommonDropdownModel[] = [];
  diagnosisData: any = [];

  HasMasterDataAlreadyFetched: boolean = false;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  problemdetailrecordingId: string = "";
  filter = new Filter();

  edit: string = "";
  resolve: string = "";

  constructor(
    private sharedservice: SharedService,
    public problemDetailRecordingService: ProblemDetailService,
    public translationService: ResourceTranslationService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    public diagnosisService: DiagnosisService,
    public chiefComplaintsService: ChiefComplaintsService,
    private formValidationService: FormValidationService
  ) {}

  ngOnInit() {
    this.visitNumberId = this.LatestitemFinal.visitNumberId;
    this.appointmentid = this.LatestitemFinal.appointmentId;
    this.prepareDataSourceProblem();
  }

  private BindMasterDataProblem(dianosisIds?): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;

      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.fetch_Enum_From_CPOEService("Laterality"),
        this.sharedservice.fetch_Enum_From_CPOEService("Confirmation"),
        this.sharedservice.fetch_Enum_From_CPOEService("Classification"),
        this.sharedservice.fetch_Enum_From_CPOEService("ProblemStatus"),
        this.sharedservice.fetch_Enum_From_CPOEService("OnsetDateType"),
        this.sharedservice.getdoctorlist(),
        this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
        this.sharedservice.getTerminologylist("", "name,displayName,id"),
        this.sharedservice.getUOMList("uomTypeId eq 'DURATIONPERIOD'", ""),
        this.diagnosisService.fetchOdata(
          "id in( " + dianosisIds + ")",
          "id,name,displayName,description,code,terminologyId"
        ),
        this.chiefComplaintsService.fetchOdata(
          "id in( " + dianosisIds + ")",
          "id,name,displayName,code"
        ),
      ]).then(function (response: any) {
        current.lateralityData = response[0];
        current.confirmationData = response[1];
        current.classificationData = response[2];
        current.problemstatusData = response[3];
        current.onsetdatetypeData = response[4];
        current.providerData = response[5];
        current.durationData = response[6].value;
        current.terminologyData = response[7].value;
        current.resolvedDurationData = response[8].value;
        current.diagnosisData = [];
        response[9].value.forEach((element) => {
          current.diagnosisData.push(element);
        });
        response[10].value.forEach((element) => {
          current.diagnosisData.push(element);
        });
        resolve();
      });
    });
  }

  public prepareDataSourceProblem() {
    this.problemtableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.problemDetailRecordingService
            .getProblemDetails(
              filter,
              this.LatestitemFinal.patientId,
              this.appointmentid,
              this.statusFilter
            )
            .then(async (response: any) => {
              if (response.body.length > 0) {
                var diagnosisIds = response.body
                  ? response.body.map((x) => x.diagnosisId)
                  : [];
                await this.BindMasterDataProblem(diagnosisIds).then(() => {
                  response.body.forEach((element: ProblemdetailModel) => {
                    element.recordedDate = this.datepipe.transform(
                      element.recordedDate,
                      this.common.datepipeFormat
                    );

                    const diagnosis = this.diagnosisData.find(
                      (x) => x.id == element.diagnosisId
                    );
                    if (diagnosis) {
                      if (element.moduleName === "ChiefComplaint") {
                        element.problemName = diagnosis.displayName;
                      } else {
                        element.problemName = diagnosis.description;
                      }
                    }

                    const LateralityData = this.lateralityData.find(
                      (x) => x.id === element.laterality
                    );
                    if (LateralityData) {
                      element.lateralityName = LateralityData.displayName;
                    }

                    const ConfirmationData = this.confirmationData.find(
                      (x) => x.id === element.confirmation
                    );
                    if (ConfirmationData) {
                      element.confirmationName = ConfirmationData.displayName;
                    }

                    const ClassificationData = this.classificationData.find(
                      (x) => x.id === element.classification
                    );
                    if (ClassificationData) {
                      element.classificationName =
                        ClassificationData.displayName;
                    }

                    const ProblemStatusData = this.problemstatusData.find(
                      (x) => x.id === element.problemStatus
                    );
                    if (ProblemStatusData) {
                      element.statusName = ProblemStatusData.displayName;
                    }

                    const OnsetDateTypeData = this.onsetdatetypeData.find(
                      (x) => x.id === element.onsetDateType
                    );
                    if (OnsetDateTypeData) {
                      element.onsetDateTypeName = OnsetDateTypeData.displayName;
                    }

                    const ProviderData = this.providerData.find(
                      (x) => x.id === element.provider
                    );
                    if (ProviderData) {
                      element.providerName = ProviderData.name;
                    }

                    const DurationData = this.durationData.find(
                      (x) => x.id === element.onsetDuration
                    );
                    if (DurationData) {
                      element.durationName = DurationData.name;
                      element.durationName =
                        element.onsetNumber + " " + DurationData.name;
                    }

                    const TerminologyData = this.terminologyData.find(
                      (x) => x.id === element.terminology
                    );
                    if (TerminologyData) {
                      element.terminologyName = TerminologyData.name;
                    }

                    const ResolvedDurationData = this.resolvedDurationData.find(
                      (x) => x.id === element.resolvedDuration
                    );
                    if (ResolvedDurationData) {
                      element.resolvedDurationName = ResolvedDurationData.name;
                      element.resolvedDurationName =
                        element.resolvedNumber +
                        " " +
                        ResolvedDurationData.name;
                    }
                  });
                  resolve(response);
                  this.itemPro = response.body;
                });
              } else {
                resolve(response);
              }
            });
        })
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      // title: "Edit",
      title: "Common.View",
      //title: this.translationService.translate("Common.View"),
      click: (row: any) => {
        this.redirectToView(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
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
      icon: "edit",
      // title: "Resolve Problem",
      title: "DiagnosisRecording.ResolveProblem",
      //title: this.resolve = this.translationService.translate("DiagnosisRecording.ResolveProblem"),
      click: (row: any) => {
        this.resolveProblem(row);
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
      //title: this.translationService.translate("Common.Remove"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "",
    //   title: "Add to Diagnosis",
    //   click: (row: any) => {
    //     this.addToDiagnosis(row);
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

  redirectToEdit(row: ProblemdetailModel) {
    this.onProblemEdit.emit(row);
    this.itemPro.find((x) => x == row).iseditmode = true;
  }
  resolveProblem(row: ProblemdetailModel) {
    this.resolveProblemrow.emit(row);
    this.itemPro.find((y) => y == row).isresolve = true;
  }
  addToDiagnosis(row: ProblemdetailModel) {}
  addToFavourite(row: ProblemdetailModel) {}
  deleteItem(row: ProblemdetailModel) {
    var deleteText = this.translationService.translate(
      "Common.YouWantToDelete"
    );
    Swal.fire({
      title: "Warning",
      text: deleteText,
      icon: "question",
      cancelButtonText: "<label>No</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, Delete",
    }).then((result) => {
      if (result.value) {
        var id = row.id;
        this.problemDetailRecordingService.remove(id).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.DeleteMsg")
          );
          this.problemtableComponent.refresh();
        });
      }
    });
    // var id = row.id;
    // this.problemDetailRecordingService.remove(id).then(() => {
    //   this.problemtableComponent.refresh();
    // });
    // let index = this.item.findIndex(x => x == row);
    // this.item.splice(index, 1);
    // this.problemtableComponent.refresh();
  }

  redirectToRepeat(row: ProblemdetailModel) {
    row.id = undefined;
    row.code = "Auto generated";
    row.recordedDate = row.lastReviewed;
    row.visitNumberId = this.LatestitemFinal.visitNumberId;
    row.appointmentId = this.LatestitemFinal.appointmentId;
    this.problemDetailRecordingService.create(row);
    this.formValidationService.showSuccessToast(
      this.translationService.translate("Common.SaveMsg")
    );
    this.problemtableComponent.refresh();
  }

  redirectToView(row: ProblemdetailModel) {
    this.onView.emit(row);
  }
}
