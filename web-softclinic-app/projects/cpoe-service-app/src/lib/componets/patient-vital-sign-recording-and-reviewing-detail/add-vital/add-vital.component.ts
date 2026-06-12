import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MaskDateInputComponent,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
} from "@ng-bootstrap/ng-bootstrap";
import { IDropdownSettings } from "ng-multiselect-dropdown";
import { DatePipe } from "@angular/common";
import { PatientVitalSignRecordingsComponent } from "../patient-vital-sign-recordings.component";
import {
  Duration,
  PatientVitalSignRecordingAndReviewingModel,
  VitalSignRecordingModel,
} from "../../../models/patient-vital-sign-recording-and-reviewing-model";
import { SharedService } from "../../../services/shared.service";
import { VitalSignChartConfigurationService } from "../../../services/vital-sign-chart-configuration-service";
import { PatientVitalSignRecordingAndReviewingService } from "../../../services/patient-vital-sign-recording-and-reviewing-service";
import { VitalSignChartConfigurationGroupModel } from "../../../models/vital-sign-chart-configuration-model";
import { VitalSignChartSectionService } from "../../../services/vital-sign-chart-section-service.service";
import { VitalSignChartSectionModel } from "../../../models/vital-sign-chart-section-model";
import moment from "moment";

@Component({
  selector: "cpoe-add-vital",
  templateUrl: "./add-vital.component.html",
  styleUrls: ["./add-vital.component.scss"],
})
export class AddVitalComponent implements OnInit {
  @ViewChild("vitalSignChartData", { static: true })
  public vitalSignChartDataComponent: MatSelectComponent;
  // for duration
  @ViewChild("vitalSignChartDurationData", { static: true })
  public vitalSignChartDurationDataComponent: MatSelectComponent;

  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("PatientVitalSignRecordingsComponent", { static: false })
  public PatientVitalSignRecordingsComponent: PatientVitalSignRecordingsComponent;
  @ViewChild("dateControlVitalSignChartDate", { static: false })
  public dateControlVitalSignChartDate: MaskDateInputComponent;
  @Output() onEditRecord = new EventEmitter<any>();
  @Output() onCloseModel = new EventEmitter<any>();

  item: PatientVitalSignRecordingAndReviewingModel =
    new PatientVitalSignRecordingAndReviewingModel();
  itemDetail: PatientVitalSignRecordingAndReviewingModel[] = [];
  text: string = "Patient-Vital-Sign-Recording";
  vitalSignChartConfiguration: any;
  vitalSignChartDetails: VitalSignRecordingModel =
    new VitalSignRecordingModel();
  vitalSignChartDetailList: VitalSignRecordingModel[] = [];
  disabledpatientinfo: boolean;
  documentData: any;
  medicationData: any;
  appointmentListDataByPatient: any = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  vitalSignChartGroupData: VitalSignChartConfigurationGroupModel[] = [];
  showActionColumn: Boolean = false;
  showLinkColumn: boolean = true;
  // vitalSignChartData: CommonDropdownModel[];
  submitted = false;
  closeResult: string;
  modalReference: NgbModalRef;
  vitalSignParameterNameData: CommonDropdownModel[];
  vitalSignChartSectionData: CommonDropdownModel[] = [];
  dynemicVitalCharacterData: CommonDropdownModel[] = [];
  dynemicVitalOxygenFlowRateData: CommonDropdownModel[] = [];
  dynemicVitalMeasurementSiteData: CommonDropdownModel[] = [];
  dynemicVitalOxygenSourceData: CommonDropdownModel[] = [];
  dynemicVitalPositionsData: CommonDropdownModel[] = [];
  dynemicVitalRhythmData: CommonDropdownModel[] = [];
  dynemicVitalSourceData: CommonDropdownModel[] = [];
  dynemicVitalVolumeData: CommonDropdownModel[] = [];
  vitalSectionMasterDataList: VitalSignChartSectionModel[] = [];
  DistinctVitalName: any = [];
  VitalNameGroup = [];
  vitalName: string;
  disable: boolean = true;
  defualt = "last3months";
  @Input() showTab: boolean = true;
  @Input() latestItem: any;
  selection = "";
  durationData = Duration;
  durationEnumData: CommonDropdownModel[] = [];
  formGroup = new FormGroup({
    VitalSignChart: new FormControl(null),
    Duration: new FormControl(null),
  });

  private syncVitalChartAndDurationControls() {
    this.formGroup.patchValue(
      {
        VitalSignChart: this.item?.vitalSignChartId ?? null,
        Duration: this.item?.duration ?? null,
      },
      { emitEvent: false }
    );
  }
  constructor(public sharedservice: SharedService,
    public vitalSignChartConfigurationService: VitalSignChartConfigurationService,
    public patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public modalService: NgbModal,
    public datepipe: DatePipe,
    public vitalSignChartSectionService: VitalSignChartSectionService,
    public common: CommonMethod
  ) {
    //   this.durationEnumData = Object.keys(this.durationData).filter(f => !isNaN(Number(f)));
  }
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.patientVitalSignRecordingAndReviewingService
      .getVitalSignChartConfigurations("", "")
      .then((response: any) => {
        // this.vitalSignChartData = response.value;
        this.vitalSignChartDataComponent.setDataSource(response.value);
        var selected = response.value.find(
          (x) => x.name === "General Vital Signs"
        )
          ? response.value.find((x) => x.name === "General Vital Signs").id
          : "";
        this.vitalSignChartDataComponent.selected = selected;
        this.item.vitalSignChartId = selected;
        this.syncVitalChartAndDurationControls();
        this.dateChange("last3months", selected);
      });
    this.sharedservice.fetchOdataParameterName("", "").then((response: any) => {
      this.vitalSignParameterNameData = response.value;
    });

    this.sharedservice
      .fetch_Enum_From_CPOEService("Duration")
      .then((response: any) => {
        this.durationEnumData = response;
        this.vitalSignChartDurationDataComponent.setDataSource(response);
        this.vitalSignChartDurationDataComponent.selected = "Last3months";
        this.item.duration = "Last3months";
        this.syncVitalChartAndDurationControls();
      });
  }
  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }
  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openVitalSignRecording(content) {
    if(this.item.patientId === undefined ||
      this.item.visitNumberId === undefined
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("VitalSignRecording.SelectPatient")
      );
      return;
    }
    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => { }
    );
  }
  dateChange(event, chartId?: string) {
    var element = document.getElementById("last3months");
    if (element) element.classList.remove("active");
    if (chartId) this.item.vitalSignChartId = chartId;
    if (!event) event = this.selection;

    if(event === "last24hrs") {
      var sd = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      var ed = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      this.selectVitalSignChart(this.item.vitalSignChartId, sd, ed, "");
      this.selection = event;
    } else if(event === "last7days") {
      var ed = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      var sd = this.datepipe.transform(
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        "yyyy-MM-dd"
      );
      this.selectVitalSignChart(this.item.vitalSignChartId, sd, ed, "");
      this.selection = event;
    } else if(event === "last15days") {
      var ed = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      var sd = this.datepipe.transform(
        new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        "yyyy-MM-dd"
      );
      this.selectVitalSignChart(this.item.vitalSignChartId, sd, ed, "");
      this.selection = event;
    } else if(event === "last1months") {
      var d = new Date();
      d.setMonth(d.getMonth() - 1);
      var ed = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      var sd = this.datepipe.transform(d, "yyyy-MM-dd");
      this.selectVitalSignChart(this.item.vitalSignChartId, sd, ed, "");
      this.selection = event;
    } else if(event === "last3months") {
      var d = new Date();
      d.setMonth(d.getMonth() - 3);
      var ed = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      var sd = this.datepipe.transform(d, "yyyy-MM-dd");
      this.selectVitalSignChart(this.item.vitalSignChartId, sd, ed, "");
      this.selection = event;
    } else if(event === "last6months") {
      var d = new Date();
      d.setMonth(d.getMonth() - 6);
      var ed = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      var sd = this.datepipe.transform(d, "yyyy-MM-dd");
      this.selectVitalSignChart(this.item.vitalSignChartId, sd, ed, "");
      this.selection = event;
    } else if(event === "last1years") {
      var d = new Date();
      d.setFullYear(d.getFullYear() - 1);
      var ed = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      var sd = this.datepipe.transform(d, "yyyy-MM-dd");
      this.selectVitalSignChart(this.item.vitalSignChartId, sd, ed, "");
      this.selection = event;
    } else {
      //2 years
      var d = new Date();
      d.setFullYear(d.getFullYear() - 2);
      var ed = this.datepipe.transform(new Date(), "yyyy-MM-dd");
      var sd = this.datepipe.transform(d, "yyyy-MM-dd");
      this.selectVitalSignChart(this.item.vitalSignChartId, sd, ed, "");
    }
  }
  clearTable() {
    this.vitalSignChartDetailList = [];
    this.item.vitalSignRecordingDetails = [];
    this.itemDetail = [];
    this.DistinctVitalName = [];
  }
  groupBy(data) {
    return data.reduce((r, { vitalSignChartSectionId }) => {
      if (
        !r.some((o) => o.vitalSignChartSectionId == vitalSignChartSectionId)
      ) {
        r.push({
          vitalSignChartSectionId,
          groupItem: data.filter(
            (v) => v.vitalSignChartSectionId == vitalSignChartSectionId
          ),
        });
      }
      return r;
    }, []);
  }

  selectVitalSignChart(event,
    startDate?: string,
    endDate?: string,
    visitNumber?: string
  ) {
    if(this.patientVitalSignRecordingAndReviewingService.patientId) {
      this.item.patientId =
        this.patientVitalSignRecordingAndReviewingService.patientId;
      this.item.visitNumberId =
        this.patientVitalSignRecordingAndReviewingService.visitNumberId;
      this.item.visitTypeId =
        this.patientVitalSignRecordingAndReviewingService.visitTypeId;
      this.item.appointmentId =
        this.patientVitalSignRecordingAndReviewingService.appointmentId;

      this.item.vitalSignChartId = event;
      this.syncVitalChartAndDurationControls();
      this.bindData();
      this.clearTable();
      if(!startDate && !endDate) {
        this.defualt = "last3months";
        var startDate = this.datepipe.transform(
          new Date(),
          this.common.inputMomentDateFormat
        );
        var endDate = this.datepipe.transform(
          new Date(),
          this.common.inputMomentDateFormat
        );

        var element = document.getElementById("last3months");
        if (element) element.classList.add("active");
      }
      if(visitNumber == "") {
        this.item.visitNumberId = visitNumber;
      }
      this.sharedservice
        .getDataByPatientId(
          this.item.patientId,
          "",
          this.item.vitalSignChartId,
          startDate,
          endDate
        )
        .then((response: any) => {
          this.itemDetail = response.item1;
          if(this.itemDetail.length > 0) {
            this.itemDetail.sort((a, b) => {
              return (
                <any>new Date(b.vitalSignChartDate) -
                <any>new Date(a.vitalSignChartDate)
              );
            });
            this.itemDetail.forEach((element, index) => {
              element.displayDateTime = this.datepipe.transform(
                element.vitalSignChartDate,
                this.common.datepipeFormat
              );
              var fm = moment(element.vitalSignChartDate).format(
                this.common.momentFormat
              );
              var date = moment.utc(fm + " " + element.vitalSignChartTime);
              var am = moment(date).format("hh:mm A");
              if (index == 0)
                element.displayDateTime =
                  this.translationService.translate(
                    "VitalSignRecording.LatestResult"
                  ) +
                  " ( " +
                  element.displayDateTime +
                  " " +
                  am +
                  " )";
              else
                element.displayDateTime =
                  element.displayDateTime + " ( " + am + " )";
            });
            response.item1.forEach((element) => {
              element.vitalSignRecordingDetails.forEach(
                (elementVitalSignRecordingDetails) => {
                  elementVitalSignRecordingDetails.vitalSignChartDate =
                    element.vitalSignChartDate;
                  elementVitalSignRecordingDetails.vitalSignChartTime =
                    element.vitalSignChartTime;
                  this.vitalSignChartDetailList.push(
                    elementVitalSignRecordingDetails
                  );
                }
              );
            });
            this.vitalSignChartGroupData = [];
            this.VitalNameGroup = [];
            const grouped = this.groupBy(this.vitalSignChartDetailList);
            var currCounter: number = 0;
            if(grouped.length > 0) {
              grouped.sort((a, b) => a.sequenceNumber - b.sequenceNumber);
            }
            // this.vitalSignChartGroupData = grouped;
            var bol = false;
            this.itemDetail.forEach((elementPrent) => {
              if(!bol) {
                bol = true;
                grouped.forEach((element) => {
                  if(element.vitalSignChartSectionId !==
                    "00000000-0000-0000-0000-000000000000"
                  ) {
                    elementPrent.vitalSignRecordingDetails.sort(
                      (a, b) => a.sequenceNumber - b.sequenceNumber
                    );
                    elementPrent.vitalSignRecordingDetails.forEach(
                      (elementChild) => {
                        var index: number = 0;
                        if(elementChild.vitalSignChartSectionId ===
                          element.vitalSignChartSectionId
                        ) {
                          var objModel =
                            new VitalSignChartConfigurationGroupModel();
                          objModel.index = index;
                          objModel.vitalSignChartSectionId =
                            element.vitalSignChartSectionId;
                          objModel.vitalId = elementChild.id;
                          this.vitalSignChartGroupData.push(objModel);
                        }
                        index++;
                      }
                    );
                  }
                });
              }
            });

            this.itemDetail.forEach((elementPrent) => {
              // elementPrent.vitalSignRecordingDetails.sort((a, b) => a.sequenceNumber - b.sequenceNumber);
              elementPrent.vitalSignRecordingDetails.sort((a, b) =>
                a.vitalSignChartSectionId < b.vitalSignChartSectionId
                  ? 1
                  : b.vitalSignChartSectionId < a.vitalSignChartSectionId
                    ? -1
                    : 0
              );
            });
            var vitalSectionIds = this.vitalSignChartDetailList.map(
              (k) => k.vitalSignChartSectionId
            );
            var currRecCount: number = 0;
            this.BindVitalValueData(vitalSectionIds).then(() => {
              this.itemDetail.forEach((mainElement) => {
                mainElement.vitalSignRecordingDetails.forEach((subElement) => {
                  subElement.vitalSignParameterName =
                    this.vitalSignParameterNameData.find(
                      (a) => a.id === subElement.vitalSignParameterId
                    ).name;
                  subElement.displayDateTime = this.datepipe.transform(
                    subElement.vitalSignChartDate,
                    this.common.inputMomentDateFormat
                  );
                  subElement.displayDateTime =
                    subElement.displayDateTime +
                    " " +
                    subElement.vitalSignChartTime;
                  subElement.showCharacter = false;
                  subElement.showMeasurementFrom = false;
                  subElement.showSource = false;
                  subElement.showRhythm = false;
                  subElement.showVolume = false;
                  subElement.showOxygenSource = false;
                  subElement.showFlowRate = false;
                  subElement.showPosition = false;
                  if(subElement.character) {
                    subElement.showCharacter = true;
                  }

                  if(subElement.measurementSite) {
                    subElement.showMeasurementFrom = true;
                  }
                  if(subElement.source) {
                    subElement.showSource = true;
                  }
                  if(subElement.rhythm) {
                    subElement.showRhythm = true;
                  }
                  if(subElement.volume) {
                    subElement.showVolume = true;
                  }
                  if(subElement.oxygenSource) {
                    subElement.showOxygenSource = true;
                  }
                  if(subElement.oxygenFlowRate) {
                    subElement.showFlowRate = true;
                  }
                  if(subElement.positions) {
                    subElement.showPosition = true;
                  }
                  subElement.isskipInDesign = false;
                  var chartData = this.vitalSignChartGroupData.find(
                    (x) =>
                      x.vitalSignChartSectionId ==
                      subElement.vitalSignChartSectionId
                  );
                  if(subElement.vitalSignChartSectionId &&
                    chartData &&
                    subElement.vitalSignChartSectionId !=
                    "00000000-0000-0000-0000-000000000000"
                  ) {
                    subElement.vitalSignParameterName =
                      this.vitalSectionMasterDataList.find(
                        (a) => a.id === subElement.vitalSignChartSectionId
                      ).name;
                  }
                  if(subElement.vitalValue == "undefined" ||
                    subElement.vitalValue == null
                  ) {
                    subElement.vitalValue = "";
                  }
                });
                // currRecCount = currRecCount + 1;
              });
              this.itemDetail[0].vitalSignRecordingDetails.forEach(
                (mainElement) => {
                  if(this.DistinctVitalName.length > 0) {
                    if (
                      this.DistinctVitalName.some(
                        (x) => x.name == mainElement.vitalSignParameterName
                      )
                    ) {
                      this.DistinctVitalName.push({
                        isSkip: true,
                        name: mainElement.vitalSignParameterName,
                      });
                    } else
                      this.DistinctVitalName.push({
                        isSkip: false,
                        name: mainElement.vitalSignParameterName,
                      });
                  } else {
                    this.DistinctVitalName.push({
                      isSkip: false,
                      name: mainElement.vitalSignParameterName,
                    });
                  }
                }
              );

              if(this.vitalSignChartGroupData.length > 0) {
                this.vitalSignChartGroupData.forEach((element) => {
                  if(this.VitalNameGroup.length > 0) {
                    if(this.VitalNameGroup[this.VitalNameGroup.length - 1]
                        .vitalSignChartSectionId ===
                      element.vitalSignChartSectionId
                    ) {
                      this.VitalNameGroup.splice(
                        this.VitalNameGroup.length - 1,
                        1
                      );
                    }
                    this.VitalNameGroup.push(element);
                  } else {
                    this.VitalNameGroup.push(element);
                  }
                });
              }
            });
          }
        });
    }
  }

  get sortData() {
    return this.itemDetail.sort((a, b) => {
      return (
        <any>new Date(b.displayDateTime) - <any>new Date(a.displayDateTime)
      );
    });
  }
  onCloseModelPopup(event) {
    this.modalReference.close();
    this.item.vitalSignChartId = event.vitalSignChartId;
    this.bindData();
    this.selectVitalSignChart(this.item.vitalSignChartId);
  }
  private BindVitalValueData(vitalSectionIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.vitalSignChartSectionService.fetchOdata(
          "id in(" + vitalSectionIds + ")",
          "*"
        ),
      ]).then(function (response: any) {
        current.vitalSectionMasterDataList = response[0].value;
        resolve();
      });
    });
  }

  bindData() {
    this.vitalSignChartConfigurationService
      .getVitalmasterMaster(this.item.vitalSignChartId)
      .then((response) => {
        this.vitalSignChartConfiguration = response;

        this.vitalSignChartConfiguration.vitalsignchartdetails.forEach(
          (vitalParameterDetail) => {
            this.vitalSignChartDetails = new VitalSignRecordingModel();
            if(vitalParameterDetail.character != null || undefined) {
              JSON.parse(vitalParameterDetail.character).forEach((element) => {
                this.dynemicVitalCharacterData.push(element);
              });
            }
            if(vitalParameterDetail.oxygenFlowRate != null || undefined) {
              JSON.parse(vitalParameterDetail.oxygenFlowRate).forEach(
                (element) => {
                  this.dynemicVitalOxygenFlowRateData.push(element);
                }
              );
            }
            if(vitalParameterDetail.measurementSite != null || undefined) {
              JSON.parse(vitalParameterDetail.measurementSite).forEach(
                (element) => {
                  this.dynemicVitalMeasurementSiteData.push(element);
                }
              );
            }
            if(vitalParameterDetail.oxygenSource != null || undefined) {
              JSON.parse(vitalParameterDetail.oxygenSource).forEach(
                (element) => {
                  this.dynemicVitalOxygenSourceData.push(element);
                }
              );
            }
            if(vitalParameterDetail.positions != null || undefined) {
              JSON.parse(vitalParameterDetail.positions).forEach((element) => {
                this.dynemicVitalPositionsData.push(element);
              });
            }
            if(vitalParameterDetail.rhythm != null || undefined) {
              JSON.parse(vitalParameterDetail.rhythm).forEach((element) => {
                this.dynemicVitalRhythmData.push(element);
              });
            }
            if(vitalParameterDetail.source != null || undefined) {
              JSON.parse(vitalParameterDetail.source).forEach((element) => {
                this.dynemicVitalSourceData.push(element);
              });
            }
            if(vitalParameterDetail.volume != null || undefined) {
              JSON.parse(vitalParameterDetail.volume).forEach((element) => {
                this.dynemicVitalVolumeData.push(element);
              });
            }
          }
        );
      });
  }

  onBackClick(event, isClose?: boolean, isSaveNext?: boolean) {
    if(!isSaveNext) {
      this.onCloseModel.emit("vitalsignsreviewandrecording");
    } else {
      this.onCloseModel.emit({
        portletName: "vitalsignsreviewandrecording",
        saveAndNext: true,
      });
    }
  }

  EditRecord(id) {
    this.onEditRecord.emit(id);
  }
  selectVitalSignChartDuration(event) {
    this.item.duration = event;
    this.syncVitalChartAndDurationControls();
    if(!this.showTab) {
      this.dateChange(event.toLowerCase());
    }
  }

  public setVitalchartSection(id) {
    if(id === "00000000-0000-0000-0000-000000000000") {
      return true;
    } else {
      this.vitalSignChartGroupData = this.vitalSignChartGroupData.filter(
        (item, i, arr) =>
          arr.findIndex(
            (t) => t.vitalSignChartSectionId === item.vitalSignChartSectionId
          ) === i
      );
      var isExist = this.vitalSignChartGroupData.find(
        (x) => x.vitalSignChartSectionId == id
      );
      if(isExist) {
        return true;
      } else {
        return false;
      }
    }
  }

  public setVitalchartSectionIndex(id, index) {
    if(id != "00000000-0000-0000-0000-000000000000") {
      this.vitalSignChartGroupData = this.vitalSignChartGroupData.filter(
        (item, i, arr) =>
          arr.findIndex(
            (t) => t.vitalSignChartSectionId === item.vitalSignChartSectionId
          ) === i
      );

      var indexValue = this.vitalSignChartGroupData.filter(
        (x) => x.vitalSignChartSectionId === id
      );
      if(indexValue) {
        return index + 1;
      } else {
        return index;
      }
    } else return index;
  }

  public setVitalchartSectionId(id) {
    var isExist = this.vitalSignChartGroupData.filter(
      (x) => x.vitalSignChartSectionId === id
    );
    if(isExist.length > 0) {
      return true;
    } else {
      false;
    }
  }
}
