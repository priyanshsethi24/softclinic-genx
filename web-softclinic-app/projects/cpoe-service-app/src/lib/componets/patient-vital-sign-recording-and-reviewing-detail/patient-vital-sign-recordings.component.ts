import { DatePipe, Location } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import momentImported from "moment";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";

import {
  PatientVitalSignRecordingAndReviewingModel,
  VitalSignRecordingModel,
} from "../../models/patient-vital-sign-recording-and-reviewing-model";
import { VitalMasterModel } from "../../models/vital-master-model";
import {
  VitalSignChartConfigurationGroupModel,
  VitalSignChartConfigurationModel,
} from "../../models/vital-sign-chart-configuration-model";
import { VitalSignChartSectionModel } from "../../models/vital-sign-chart-section-model";
import { PatientConsultationSoapNotesService } from "../../services/patient-consultation-soap-notes-service";
import { PatientVitalSignRecordingAndReviewingService } from "../../services/patient-vital-sign-recording-and-reviewing-service";
import { SharedService } from "../../services/shared.service";
import { VitalMasterService } from "../../services/vital-master-service";
import { VitalSignChartConfigurationService } from "../../services/vital-sign-chart-configuration-service";
import { VitalSignChartSectionService } from "../../services/vital-sign-chart-section-service.service";
import { modalItem } from "../../models/availability-details-model";

const moment = momentImported;
@Component({
  selector: "cpoe-patient-vital-sign-recordings",
  templateUrl: "./patient-vital-sign-recordings.component.html",
  styleUrls: ["./patient-vital-sign-recordings.component.scss"],
})
export class PatientVitalSignRecordingsComponent implements OnInit {
  @ViewChild("vitalSignChartData", { static: true })
  public vitalSignChartDataComponent: MatSelectComponent;
  submitted: boolean;
  vitalSignChartConfiguration: any;
  vitalMasterData: VitalMasterModel = new VitalMasterModel();
  vitalMasterDataList: VitalMasterModel[] = [];
  vitalSectionMasterData: VitalSignChartSectionModel =
    new VitalSignChartSectionModel();
  vitalSectionMasterDataList: VitalSignChartSectionModel[] = [];
  UnitOfMeasurementData: CommonDropdownModel[] = [];
  @Input() isVital: boolean;

  @Input() latestItem: any;
  @Input() item: PatientVitalSignRecordingAndReviewingModel =
    new PatientVitalSignRecordingAndReviewingModel();
  vitalSignChartDetails: VitalSignRecordingModel =
    new VitalSignRecordingModel();
  @Output() onNewRowAdd = new EventEmitter<any>();
  @Output() onCloseModel = new EventEmitter<any>();
  @Output() onCancelClick = new EventEmitter();
  vitalSignChartData: CommonDropdownModel[];
  dynemicVitalCharacterData: CommonDropdownModel[] = [];
  dynemicVitalOxygenFlowRateData: CommonDropdownModel[] = [];
  dynemicVitalMeasurementSiteData: CommonDropdownModel[] = [];
  dynemicVitalOxygenSourceData: CommonDropdownModel[] = [];
  dynemicVitalPositionsData: CommonDropdownModel[] = [];
  dynemicVitalRhythmData: CommonDropdownModel[] = [];
  dynemicVitalSourceData: CommonDropdownModel[] = [];
  dynemicVitalVolumeData: CommonDropdownModel[] = [];
  vitalSignChartGroupData: VitalSignChartConfigurationGroupModel[] = [];
  vitalSignParameterEdit = new PatientVitalSignRecordingAndReviewingModel();
  autoSuggestionData: CommonDropdownModel[];
  aivitaloptions: CommonDropdownModel[] = [];
  @Input() patientData: any;
  intervalId: any;

  vitalHeight: string;
  vitalHeightInch: string;
  vitalWeight: string;

  patientAge: number;
  aivitalheight: number;
  aivitalheightinch: number;
  aiweightdata: number;
  aibloodsystolic: number;
  aiblooddiastolic: number;

  formGroup = new FormGroup({
    VitalSignChart: new FormControl("", Validators.required),
    VitalSignChartDate: new FormControl("", Validators.required),
    VitalSignChartTime: new FormControl("", Validators.required),
    // VitalValue: new FormControl(null),
    // Character: new FormControl(null),
    // VitalOxygenFlowRate: new FormControl(null),
    // MeasurementSite: new FormControl(null),
    // ShowOxygenSource: new FormControl(null),
    // VitalRhythm: new FormControl(null),
    // VitalSource: new FormControl(null),
    // VitalVolume: new FormControl(null),
    // Positions: new FormControl(null)
  });
  errorArray: any[];
  autoSuggestionVisible: boolean[] = [];
  isViewEnable: boolean = false;
  constructor(
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public vitalSignChartConfigurationService: VitalSignChartConfigurationService,
    public patientVitalSignRecordingAndReviewingService: PatientVitalSignRecordingAndReviewingService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public sharedService: SharedService,
    public vitalMasterService: VitalMasterService,
    public vitalSignChartSectionService: VitalSignChartSectionService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    private location: Location
  ) { }

  private syncVitalSignChartControl() {
    this.formGroup.controls["VitalSignChart"].setValue(
      this.item?.vitalSignChartId ?? "",
      { emitEvent: false }
    );
  }

  ngOnInit() {
    this.patientConsultationSoapNotesService.isViewEnableForVisit.subscribe(
      (value) => {
        this.isViewEnable = value;
        if (value === null) {
          this.isViewEnable = false;
        } else {
          this.isViewEnable = value;
        }
      }
    );
    if (!this.item.vitalSignChartDate) this.item.vitalSignChartDate = moment();

    var _time = new Date();
    this.item.vitalSignChartTime =
      (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
      ":" +
      (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
    this.patientVitalSignRecordingAndReviewingService
      .getVitalSignChartConfigurations("", "")
      .then((response: any) => {
        this.vitalSignChartData = response.value;
        this.vitalSignChartDataComponent.setDataSource(response.value);
        var selected = response.value.find(
          (x) => x.name === "General Vital Signs"
        ).id;
        this.vitalSignChartDataComponent.selected = selected;
        this.item.vitalSignChartId = selected;
        this.syncVitalSignChartControl();
        //sthis.selectVitalSignChart(selected, true);
      });
    this.item.patientId =
      this.patientVitalSignRecordingAndReviewingService.patientId;
    this.item.visitNumberId =
      this.patientVitalSignRecordingAndReviewingService.visitNumberId;
    this.item.visitTypeId =
      this.patientVitalSignRecordingAndReviewingService.visitTypeId;
    this.item.appointmentId =
      this.patientVitalSignRecordingAndReviewingService.appointmentId;
    this.item.doctorId =
      this.patientVitalSignRecordingAndReviewingService.doctorId;
    this.item.facilityId =
      this.patientVitalSignRecordingAndReviewingService.facilityId;
    this.patientAge = this.patientVitalSignRecordingAndReviewingService
      .patientAge
      ? +this.patientVitalSignRecordingAndReviewingService.patientAge.substring(
        0,
        2
      )
      : null;
    // this.sharedService.getbyvitalsignsdistinct(this.item.patientId, "Vitalsigns").then((response: any) => {
    //   var data = response.value;
    //   // this.patientVitalSignRecordingAndReviewingService.getbyvitalsignsdistinct("patientId eq " + this.item.patientId, "vitalSignRecordingDetails", false, 'vitalSignRecordingDetails').then((response: any) => {
    //   // var data = patientvitalvalue.sort((a, b) => {
    //   //   return <any>new Date(b.createdAt) - <any>new Date(a.createdAt);
    //   // });

    //   //Height
    //   var heightinc = data[0].vitalSignRecordingDetails.find(x => x.vitalSignParameterId == "a4d8a6a8-8e8f-4f50-b591-45f96ee89605");
    //   if(heightinc) {
    //     this.aivitalheightinch = heightinc.vitalValue;
    //   }
    //   var heightft = data[0].vitalSignRecordingDetails.find(x => x.vitalSignParameterId == "30734a5d-b510-4603-a32d-a2c52ee4a58e");
    //   if(heightft) {
    //     this.aivitalheight = heightft.vitalValue;
    //   }

    //   //Weight
    //   this.aiweightdata = data[0].vitalSignRecordingDetails.find(x => x.vitalSignParameterId == "5e96de92-03a5-490a-88f5-d151173671e3").vitalValue;

    //   //Blood pressure
    //   this.aibloodsystolic = data[0].vitalSignRecordingDetails.find(x => x.vitalSignParameterId == "9d3e12e4-465c-48c5-b560-420e74bb9978").vitalValue;
    //   this.aiblooddiastolic = data[0].vitalSignRecordingDetails.find(x => x.vitalSignParameterId == "1e701e5c-9d0b-4bea-aa32-6586fb7f7ae6").vitalValue;
    // })

    this.sharedService
      .getDurationUOMList("uomTypeId eq 'VITALSIGNS'", "")
      .then((response: any) => {
        this.UnitOfMeasurementData = response.value;
        if (this.UnitOfMeasurementData)
          this.UnitOfMeasurementData.forEach((element) => {
            element.displayName = element.name;
          });
      });

    this.getVital().then((response: any) => {
      if (response == "Add") {
        this.patientVitalSignRecordingAndReviewingService
          .getVitalSignChartConfigurations("", "")
          .then((response: any) => {
            this.vitalSignChartData = response.value;
            this.vitalSignChartDataComponent.setDataSource(response.value);
            var selected = response.value.find(
              (x) => x.name === "General Vital Signs"
            ).id;
            this.vitalSignChartDataComponent.selected = selected;
            this.AddVital();
          });
      } else {
        this.item = this.vitalSignParameterEdit;
        if (
          this.item.vitalSignChartId == "00000000-0000-0000-0000-000000000000"
        ) {
          this.item.vitalSignChartId =
            this.vitalSignChartDataComponent.selected;
        }
        if (this.item.vitalSignChartId && this.item.vitalSignChartId != "") {
          this.selectVitalSignChart(this.item.vitalSignChartId, true);
          this.item.vitalSignRecordingDetails.forEach((element) => {
            var unit = this.UnitOfMeasurementData.find(
              (x) => x.id == element.vitalSignParameter.unitofMeasurement
            );
            element.vitalDefualtValue = element.vitalValue; // Number(element.vitalValue);
            if (
              element.vitalValue == "" ||
              element.vitalValue == "undefined" ||
              element.vitalValue == null ||
              element.vitalValue == "NaN"
            )
              element.vitalSignParameterNamePlaceHolder = unit.displayName;
          });
        }
      }
    });

    this.intervalId = setInterval(() => {
      this.item.appointmentId = this.patientData.appointmentId;
      this.item.doctorId = this.patientData.doctorId;
      this.item.patientId = this.patientData.patientId;
      this.item.visitNumberId = this.patientData.visitNumberId;
      this.item.visitTypeId = this.patientData.visitTypeId;
      this.item.facilityId = this.patientData.facilityId;
      this.item.status = "ACTIVE";

      if (this.item) {
        this.IsValidDate(this.item.vitalSignChartDate, "VitalSignChartDate");
        this.submitted = true;
        this.errorArray = [];
        for (let i = 0; i < this.item.vitalSignRecordingDetails.length; i++) {
          this.item.vitalSignRecordingDetails[i].vitalValue = String(
            this.item.vitalSignRecordingDetails[i].vitalDefualtValue
          ); //this.item.vitalSignRecordingDetails[i];
          if (this.item.vitalSignRecordingDetails[i].sequenceNumber)
            if (
              Number(this.item.vitalSignRecordingDetails[i].vitalDefualtValue) <
              0 &&
              this.item.vitalSignRecordingDetails[
                i
              ].vitalSignParameterName.toLocaleLowerCase() != "temparature"
            ) {
              this.errorArray.push(
                "negative values are not allowed for " +
                this.item.vitalSignRecordingDetails[i].vitalSignParameterName
              );
              this.item.vitalSignRecordingDetails[i].sequence =
                this.item.vitalSignRecordingDetails[i].sequenceNumber;
            } else {
              this.item.vitalSignRecordingDetails[i].sequence = i;
            }
        }
        var endDateTime = moment();
        var dateTimeComper = moment(
          moment(this.item.vitalSignChartDate).format(
            this.common.momentFormat
          ) +
          " " +
          this.item.vitalSignChartTime
        );

        if (this.item.id) {
          const hasValidVitalValue = this.item.vitalSignRecordingDetails.filter(
            (x) => x.vitalValue != "undefined"
          );

          if (hasValidVitalValue.length > 0) {
            this.patientVitalSignRecordingAndReviewingService
              .update(this.item)
              .then((response) => { });
          } else {
            const hasValidVitalValue =
              this.item.vitalSignRecordingDetails.filter(
                (x) => x.vitalValue != "undefined"
              );

            if (hasValidVitalValue.length > 0) {
              this.patientVitalSignRecordingAndReviewingService
                .create(this.item)
                .then((response) => { });
            }
          }
        }
      }
    }, 30000);
  }

  IsValidDate(inputDate, fcName) {
    try {
      var dateobj = moment(inputDate);
      if (dateobj.isValid() === false) {
        this.formGroup.controls[fcName].setErrors({ incorrect: true });
      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ incorrect: true });
    }
  }
  save(event, isClose?: boolean, isSaveNext?: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    if (this.latestItem) {
      console.log(this.item);
      this.item.patientId = this.latestItem.patientId;
      this.item.visitNumberId = this.latestItem.visitNumberId;
      this.item.visitTypeId = this.latestItem.visitTypeId;
      this.item.appointmentId = this.latestItem.appointmentId;
      this.item.doctorId = this.latestItem.doctorId;
      this.item.facilityId = this.latestItem.facilityId;
      this.patientConsultationSoapNotesService.isNewHid.next(false);
    }

    this.formGroup.markAllAsTouched();
    this.IsValidDate(this.item.vitalSignChartDate, "VitalSignChartDate");
    this.submitted = true;
    this.errorArray = [];

    for (let i = 0; i < this.item.vitalSignRecordingDetails.length; i++) {
      if (
        this.item.vitalSignRecordingDetails[i].vitalActualName === "BMI" &&
        (this.item.vitalSignRecordingDetails[i].vitalDefualtValue ===
          "undefined" ||
          this.item.vitalSignRecordingDetails[i].vitalDefualtValue === "NaN")
      ) {
        this.item.vitalSignRecordingDetails[i].vitalValue = undefined;
        this.item.vitalSignRecordingDetails[i].vitalDefualtValue =
          this.item.vitalSignRecordingDetails[i].vitalValue;
      } else {
        this.item.vitalSignRecordingDetails[i].vitalValue = String(
          this.item.vitalSignRecordingDetails[i].vitalDefualtValue
        );
      }
      this.item.vitalSignRecordingDetails[i].vitalValue = String(
        this.item.vitalSignRecordingDetails[i].vitalDefualtValue
      ); //this.item.vitalSignRecordingDetails[i];

      // if (!this.item.vitalSignRecordingDetails[i].vitalValue || this.item.vitalSignRecordingDetails[i].vitalValue.trim() === '') {
      //   this.errorArray.push(`${this.item.vitalSignRecordingDetails[i].vitalSignParameterName} cannot be null or empty.`);
      // }

      if (this.item.vitalSignRecordingDetails[i].sequenceNumber)
        if (
          Number(this.item.vitalSignRecordingDetails[i].vitalDefualtValue) <
          0 &&
          this.item.vitalSignRecordingDetails[
            i
          ].vitalSignParameterName.toLocaleLowerCase() != "temparature"
        ) {
          this.errorArray.push(
            "negative values are not allowed for " +
            this.item.vitalSignRecordingDetails[i].vitalSignParameterName
          );
          this.item.vitalSignRecordingDetails[i].sequence =
            this.item.vitalSignRecordingDetails[i].sequenceNumber;
        } else {
          this.item.vitalSignRecordingDetails[i].sequence = i;
        }
    }

    if (this.latestItem == "null") {
      this;
    }
    if (this.errorArray.length > 0) {
      this.errorArray.forEach((element) => {
        this.formValidationService.showFailerToast(element);
      });

      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }
    // this.item.vitalSignRecordingDetails.forEach(element => {
    //   element.vitalValue = String(element.vitalDefualtValue);
    // });
    //var timeComper = moment(this.item.vitalSignChartTime, 'h:mm');
    var endDateTime = moment();
    var dateTimeComper = moment(
      moment(this.item.vitalSignChartDate).format(this.common.momentFormat) +
      " " +
      this.item.vitalSignChartTime
    );

    if (dateTimeComper.isBefore(endDateTime)) {
      this.formGroup.controls["VitalSignChartTime"].setErrors(null);
    } else {
      this.formGroup.controls["VitalSignChartTime"].setErrors({
        CustomError: true,
      });
    }
    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute("disabled");
      return;
    }
    ////this.item.vitalSignChartDate = moment.utc(this.item.vitalSignChartDate);

    if (this.item.id) {
      const hasValidVitalValue = this.item.vitalSignRecordingDetails.filter(
        (x) => x.vitalValue != "undefined"
      );

      if (hasValidVitalValue.length > 0) {
        this.patientVitalSignRecordingAndReviewingService
          .update(this.item)
          .then(
            (response) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.UpdateMsg")
              );
              if (isClose || isSaveNext) {
                this.onBackClick(event, isClose, isSaveNext);
              }
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected
              );
            }
          );
      }
    } else {
      const hasValidVitalValue = this.item.vitalSignRecordingDetails.filter(
        (x) => x.vitalValue != "undefined"
      );

      if (hasValidVitalValue.length > 0) {
        this.sharedService.patienConsultationSoapNoteModel.subscribe(
          (modelData) => {
            this.item.patientConsultationSoapNotes = modelData;
            this.item.facilityId = modelData.facilityId;
          }
        );
        this.patientVitalSignRecordingAndReviewingService
          .create(this.item)
          .then(
            (response) => {
              this.patientConsultationSoapNotesService.isNewGenrateRounNote.next(
                false
              );
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.SaveMsg")
              );
              if (isClose || isSaveNext) {
                this.onBackClick(event, isClose, isSaveNext);
              }
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(
                this.formGroup,
                rejected
              );
            }
          );
      }
    }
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
  selectVitalSignChart(event, Iseditable: boolean = false): Promise<any> {
    return new Promise((resolve, reject) => {
      this.item.vitalSignChartId = event;
      this.syncVitalSignChartControl();
      this.vitalSignChartGroupData = [];
      if (!Iseditable) {
        this.item.vitalSignRecordingDetails = [];
      }
      //  if(this.item.vitalSignRecordingDetails.length > 0) {
      else {
        if (this.item.vitalSignRecordingDetails.length > 0) {
          const grouped = this.groupBy(this.item.vitalSignRecordingDetails);
          grouped.forEach((element) => {
            if (
              element.vitalSignChartSectionId !==
              "00000000-0000-0000-0000-000000000000"
            ) {
              for (
                let index = 0;
                index < this.item.vitalSignRecordingDetails.length;
                index++
              ) {
                if (
                  this.item.vitalSignRecordingDetails[index]
                    .vitalSignChartSectionId === element.vitalSignChartSectionId
                ) {
                  var objModel = new VitalSignChartConfigurationGroupModel();
                  objModel.index = index;
                  objModel.vitalSignChartSectionId =
                    element.vitalSignChartSectionId;
                  this.vitalSignChartGroupData.push(objModel);
                }
              }
            }
          });
          this.item.vitalSignRecordingDetails.forEach((element) => {
            element.isskipInDesign = false;
          });
          if (this.item.vitalSignRecordingDetails.length > 0) {
            if (this.vitalSignChartGroupData.length > 0) {
              this.item.vitalSignRecordingDetails[
                this.vitalSignChartGroupData[1].index
              ].isskipInDesign = true;
            }
          }
        }
      }
      if (this.item.vitalSignChartId) {
        this.vitalSignChartConfigurationService
          .getVitalmasterMaster(this.item.vitalSignChartId)
          .then((response: any) => {
            this.vitalSignChartConfiguration = response;
            var responseList = response as VitalSignChartConfigurationModel;
            if (responseList.vitalsignchartdetails.length > 0) {
              responseList.vitalsignchartdetails.sort(
                (a, b) => a.sequenceNumber - b.sequenceNumber
              );
            }
            var vitalsignList = responseList.vitalsignchartdetails
              ? responseList.vitalsignchartdetails.filter(
                (item, i, arr) =>
                  arr.findIndex(
                    (t) =>
                      t.vitalSignParameterId === item.vitalSignParameterId
                  ) === i
              )
              : undefined;
            if (vitalsignList) {
              const grouped = this.groupBy(vitalsignList);

              grouped.forEach((element) => {
                if (
                  element.vitalSignChartSectionId !==
                  "00000000-0000-0000-0000-000000000000"
                ) {
                  for (
                    let index = 0;
                    index < responseList.vitalsignchartdetails.length;
                    index++
                  ) {
                    if (
                      responseList.vitalsignchartdetails[index]
                        .vitalSignChartSectionId ===
                      element.vitalSignChartSectionId
                    ) {
                      var objModel =
                        new VitalSignChartConfigurationGroupModel();
                      objModel.index = index;
                      objModel.vitalSignChartSectionId =
                        element.vitalSignChartSectionId;
                      this.vitalSignChartGroupData.push(objModel);
                    }
                  }
                }
              });

              var vitalids = vitalsignList
                ? vitalsignList.map((k) => k.vitalSignParameterId)
                : undefined;
              var vitalSectionIds = vitalsignList
                ? vitalsignList.map((k) => k.vitalSignChartSectionId)
                : undefined;
              if (vitalids && vitalSectionIds) {
                this.BindVitalValueData(vitalids, vitalSectionIds).then(() => {
                  this.vitalSignChartConfiguration.vitalsignchartdetails.forEach(
                    (vitalParameterDetail) => {
                      let _vitalSignChartDetails =
                        new VitalSignRecordingModel();
                      this.vitalMasterData = this.vitalMasterDataList.find(
                        (a) =>
                          a.id === vitalParameterDetail.vitalSignParameterId
                      );
                      _vitalSignChartDetails.vitalSignParameterName =
                        this.vitalMasterData.name;
                      if (Iseditable) {
                        this.item.vitalSignRecordingDetails.forEach(
                          (element) => {
                            if (
                              element.vitalSignParameterId ==
                              this.vitalMasterData.id
                            ) {
                              element.vitalSignParameterName =
                                this.vitalMasterDataList.find(
                                  (a) =>
                                    a.id ===
                                    vitalParameterDetail.vitalSignParameterId
                                ).name;
                              var unit = this.UnitOfMeasurementData.find(
                                (x) =>
                                  x.id == this.vitalMasterData.unitofMeasurement
                              );
                              if (unit) {
                                element.vitalActualName =
                                  element.vitalSignParameterName;
                                var parameterName =
                                  element.vitalSignParameterName +
                                  " ( " +
                                  unit.displayName +
                                  " ) ";
                                element.vitalSignParameterName = parameterName;
                              }
                              element.maximumValue =
                                this.vitalMasterData.maximumValue;
                              element.minimumValue =
                                this.vitalMasterData.minimumValue;
                              if (
                                this.vitalMasterData.parameterType != "TEXT" ||
                                "LONGTEXT"
                              ) {
                                element.type = "number";
                              } else {
                                element.type = "text";
                              }
                              if (vitalParameterDetail.showSource) {
                                element.showSource =
                                  vitalParameterDetail.showSource;
                                // JSON.parse(vitalParameterDetail.source).forEach(element => {
                                //   this.dynemicVitalSourceData.push(element);
                                // });
                              }
                              if (vitalParameterDetail.showPosition) {
                                element.showPosition =
                                  vitalParameterDetail.showPosition;
                                // JSON.parse(vitalParameterDetail.positions).forEach(element => {
                                //   this.dynemicVitalPositionsData.push(element);
                                // });
                              }
                              if (vitalParameterDetail.showFlowRate) {
                                element.showFlowRate =
                                  vitalParameterDetail.showFlowRate;
                                // JSON.parse(vitalParameterDetail.oxygenFlowRate).forEach(element => {
                                //   this.dynemicVitalOxygenFlowRateData.push(element);
                                // });
                              }
                              if (vitalParameterDetail.showMeasurementFrom) {
                                element.showMeasurementFrom =
                                  vitalParameterDetail.showMeasurementFrom;
                                // JSON.parse(vitalParameterDetail.measurementSite).forEach(element => {
                                //   this.dynemicVitalMeasurementSiteData.push(element);
                                // });
                              }
                              if (vitalParameterDetail.showRhythm) {
                                element.showRhythm =
                                  vitalParameterDetail.showRhythm;
                                // JSON.parse(vitalParameterDetail.rhythm).forEach(element => {
                                //   this.dynemicVitalRhythmData.push(element);
                                // });
                              }
                              if (vitalParameterDetail.showVolume) {
                                element.showVolume =
                                  vitalParameterDetail.showVolume;
                                // JSON.parse(vitalParameterDetail.volume).forEach(element => {
                                //   this.dynemicVitalVolumeData.push(element);
                                // });
                              }
                              if (vitalParameterDetail.ShowCharacter) {
                                element.showCharacter =
                                  vitalParameterDetail.ShowCharacter;
                                // JSON.parse(vitalParameterDetail.character).forEach(element => {
                                //   this.dynemicVitalCharacterData.push(element);
                                // });
                              }
                              if (vitalParameterDetail.showOxygenSource) {
                                element.showOxygenSource =
                                  vitalParameterDetail.showOxygenSource;
                                // JSON.parse(vitalParameterDetail.oxygenSource).forEach(element => {
                                //   this.dynemicVitalOxygenSourceData.push(element);
                                // });
                              }
                              if (vitalParameterDetail.sequenceNumber) {
                                element.sequenceNumber =
                                  vitalParameterDetail.sequenceNumber;
                              }
                            }
                          }
                        );
                      } else {
                        var unit = this.UnitOfMeasurementData.find(
                          (x) => x.id == this.vitalMasterData.unitofMeasurement
                        );

                        if (unit) {
                          _vitalSignChartDetails.vitalActualName =
                            _vitalSignChartDetails.vitalSignParameterName;
                          var parameterName =
                            _vitalSignChartDetails.vitalSignParameterName +
                            "(" +
                            unit.displayName +
                            ")";
                          _vitalSignChartDetails.vitalSignParameterName =
                            parameterName;
                          _vitalSignChartDetails.vitalSignParameterNamePlaceHolder =
                            unit.displayName;
                        }
                        if (
                          this.vitalMasterData.id ==
                          "9d3e12e4-465c-48c5-b560-420e74bb9978"
                        ) {
                          _vitalSignChartDetails.vitalSignParameterNamePlaceHolder =
                            this.vitalMasterData.name.replace(
                              "Blood Pressure - ",
                              ""
                            );
                        }
                        if (
                          this.vitalMasterData.id ==
                          "1e701e5c-9d0b-4bea-aa32-6586fb7f7ae6"
                        ) {
                          _vitalSignChartDetails.vitalSignParameterNamePlaceHolder =
                            this.vitalMasterData.name.replace(
                              "Blood Pressure - ",
                              ""
                            );
                        }
                        if (
                          this.vitalMasterData.parameterType != "TEXT" ||
                          "LONGTEXT"
                        ) {
                          _vitalSignChartDetails.type = "number";
                          _vitalSignChartDetails.maximumValue =
                            this.vitalMasterData.maximumValue;
                          _vitalSignChartDetails.minimumValue =
                            this.vitalMasterData.minimumValue;
                          // _vitalSignChartDetails.vitalDefualtValue = Number(this.vitalMasterData.defaultValue);
                        } else {
                          _vitalSignChartDetails.type = "text";
                          _vitalSignChartDetails.maximumValue = 250;
                          _vitalSignChartDetails.minimumValue = 1;
                          // _vitalSignChartDetails.vitalDefualtValue = Number(this.vitalMasterData.defaultValue);
                        }
                        _vitalSignChartDetails.minimumValue =
                          this.vitalMasterData.minimumValue;
                        _vitalSignChartDetails.vitalSignParameterId =
                          vitalParameterDetail.vitalSignParameterId;
                        _vitalSignChartDetails.showCharacter =
                          vitalParameterDetail.showCharacter;
                        _vitalSignChartDetails.showMeasurementFrom =
                          vitalParameterDetail.showMeasurementFrom;
                        _vitalSignChartDetails.showSource =
                          vitalParameterDetail.showSource;
                        _vitalSignChartDetails.showRhythm =
                          vitalParameterDetail.showRhythm;
                        _vitalSignChartDetails.showVolume =
                          vitalParameterDetail.showVolume;
                        _vitalSignChartDetails.showOxygenSource =
                          vitalParameterDetail.showOxygenSource;
                        _vitalSignChartDetails.showFlowRate =
                          vitalParameterDetail.showFlowRate;
                        _vitalSignChartDetails.vitalSignChartSectionId =
                          vitalParameterDetail.vitalSignChartSectionId;
                        _vitalSignChartDetails.showPosition =
                          vitalParameterDetail.showPosition;
                        _vitalSignChartDetails.sequenceNumber =
                          vitalParameterDetail.sequenceNumber;

                        _vitalSignChartDetails.isskipInDesign = false;
                        this.item.vitalSignRecordingDetails.push(
                          _vitalSignChartDetails
                        );
                      }
                      if (vitalParameterDetail.character != null || undefined) {
                        this.dynemicVitalCharacterData = [];
                        JSON.parse(vitalParameterDetail.character).forEach(
                          (element) => {
                            this.dynemicVitalCharacterData.push(element);
                          }
                        );
                      }
                      if (
                        vitalParameterDetail.oxygenFlowRate != null ||
                        undefined
                      ) {
                        this.dynemicVitalOxygenFlowRateData = [];
                        JSON.parse(vitalParameterDetail.oxygenFlowRate).forEach(
                          (element) => {
                            this.dynemicVitalOxygenFlowRateData.push(element);
                          }
                        );
                      }
                      if (
                        vitalParameterDetail.measurementSite != null ||
                        undefined
                      ) {
                        this.dynemicVitalMeasurementSiteData = [];
                        JSON.parse(
                          vitalParameterDetail.measurementSite
                        ).forEach((element) => {
                          this.dynemicVitalMeasurementSiteData.push(element);
                        });
                      }
                      if (
                        vitalParameterDetail.oxygenSource != null ||
                        undefined
                      ) {
                        this.dynemicVitalOxygenSourceData = [];
                        JSON.parse(vitalParameterDetail.oxygenSource).forEach(
                          (element) => {
                            this.dynemicVitalOxygenSourceData.push(element);
                          }
                        );
                      }
                      if (vitalParameterDetail.positions != null || undefined) {
                        this.dynemicVitalPositionsData = [];
                        JSON.parse(vitalParameterDetail.positions).forEach(
                          (element) => {
                            this.dynemicVitalPositionsData.push(element);
                          }
                        );
                      }
                      if (vitalParameterDetail.rhythm != null || undefined) {
                        this.dynemicVitalRhythmData = [];
                        JSON.parse(vitalParameterDetail.rhythm).forEach(
                          (element) => {
                            this.dynemicVitalRhythmData.push(element);
                          }
                        );
                      }
                      if (vitalParameterDetail.source != null || undefined) {
                        this.dynemicVitalSourceData = [];
                        JSON.parse(vitalParameterDetail.source).forEach(
                          (element) => {
                            this.dynemicVitalSourceData.push(element);
                          }
                        );
                      }
                      if (vitalParameterDetail.volume != null || undefined) {
                        this.dynemicVitalVolumeData = [];
                        JSON.parse(vitalParameterDetail.volume).forEach(
                          (element) => {
                            this.dynemicVitalVolumeData.push(element);
                          }
                        );
                      }
                    }
                  );
                  for (
                    let index = 0;
                    index < this.item.vitalSignRecordingDetails.length;
                    index++
                  ) {
                    this.autoSuggestionVisible.push(false);
                  }
                  // this.item.vitalSignRecordingDetails.forEach(element => {
                  //   if (this.vitalSignChartGroupData.length > 0 && element.vitalSignChartSectionId == this.vitalSignChartGroupData[0].vitalSignChartSectionId) {
                  //     this.vitalSignChartGroupData[0].vitalSignChartSectionName = this.vitalSectionMasterDataList.find(a => a.id === element.vitalSignChartSectionId).name;
                  //   }
                  // });

                  this.vitalSignChartGroupData.forEach((elementChart) => {
                    if (
                      elementChart.vitalSignChartSectionId !=
                      "00000000-0000-0000-0000-000000000000"
                    ) {
                      elementChart.vitalSignChartSectionName =
                        this.vitalSectionMasterDataList.find(
                          (a) => a.id === elementChart.vitalSignChartSectionId
                        ).name;
                    }
                  });

                  if (this.item.vitalSignRecordingDetails.length > 0) {
                    if (this.vitalSignChartGroupData.length > 0) {
                      this.vitalSignChartGroupData.forEach((elementSeq) => {
                        var vitalSkipObj =
                          this.item.vitalSignRecordingDetails.filter(
                            (x) =>
                              x.vitalSignChartSectionId ===
                              elementSeq.vitalSignChartSectionId
                          );
                        if (vitalSkipObj.length > 0) {
                          vitalSkipObj[1].isskipInDesign = true;
                          vitalSkipObj[0].isskipInDesign = false;
                          // this.item.vitalSignRecordingDetails[this.vitalSignChartGroupData[1].index].isskipInDesign = true;
                          // this.item.vitalSignRecordingDetails[this.vitalSignChartGroupData[0].index].isskipInDesign = false;
                        }
                      });
                    }
                    // this.item.vitalSignRecordingDetails[this.vitalSignChartGroupData[1].index].isskipInDesign = true;
                    // this.item.vitalSignRecordingDetails[this.vitalSignChartGroupData[3].index].isskipInDesign = true;
                  }
                  if (this.item.vitalSignRecordingDetails.length > 0) {
                    this.item.vitalSignRecordingDetails.sort(
                      (a, b) => a.sequenceNumber - b.sequenceNumber
                    );
                  }
                });
              }
            }
            resolve(null);
          })
          .catch((reason) => {
            console.log(reason);
            resolve(null);
          });
      }

      resolve(this.item);
    });
  }

  public setVitalchartSection(id) {
    if (id === "00000000-0000-0000-0000-000000000000") {
      return true;
    } else {
      var isExist = this.vitalSignChartGroupData.filter(
        (x) => x.vitalSignChartSectionId != id
      );
      if (isExist.length > 0) {
        return false;
      } else {
        true;
      }
    }
  }

  public setVitalchartSectionId(id) {
    var isExist = this.vitalSignChartGroupData.filter(
      (x) => x.vitalSignChartSectionId === id
    );
    if (isExist.length > 0) {
      return true;
    } else {
      false;
    }
  }

  public setVitalchartSectionName(id) {
    var val = this.vitalSignChartGroupData.find(
      (x) => x.vitalSignChartSectionId === id
    );
    if (val && val.vitalSignChartSectionName) {
      return val.vitalSignChartSectionName;
    } else {
      return "";
    }
  }

  public setVitalchartSectionIndex(id) {
    if (id != "00000000-0000-0000-0000-000000000000") {
      var indexValue = this.vitalSignChartGroupData.filter(
        (x) => x.vitalSignChartSectionId === id
      );
      if (indexValue.length > 1) {
        return indexValue[1].index;
      } else {
        return 0;
      }
    }
  }

  private BindVitalValueData(
    vitalIds: string[],
    vitalSectionIds: string[]
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all([
        this.vitalMasterService.fetchOdata("id in(" + vitalIds + ")", "*"),
        this.vitalSignChartSectionService.fetchOdata(
          "id in(" + vitalSectionIds + ")",
          "*"
        ),
      ]).then(function (response: any) {
        current.vitalMasterDataList = response[0].value;
        current.vitalSectionMasterDataList = response[1].value;
        resolve();
      });
    });
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "vitalSignChartDate") {
      this.item.vitalSignChartDate = datevalue;
    }
  }

  onBackClick(event, isClose?: boolean, isSaveNext?: boolean) {
    if (this.isVital === false || this.isVital === undefined) {
      if (!isSaveNext) {
        this.onCloseModel.emit("vitalsignsreviewandrecording");
      } else {
        this.onCloseModel.emit({
          portletName: "vitalsignsreviewandrecording",
          saveAndNext: true,
        });
      }
    } else {
      this.location.back();
    }
  }

  setClass(fname) {
    if (
      this.formGroup.controls[fname].status.toLowerCase() === "invalid" &&
      this.submitted == true
    ) {
      return "invalidField";
    } else {
      return "validField";
    }
  }

  AddVital() {
    var chartId = this.vitalSignChartData.find(
      (x) => x.name === "General Vital Signs"
    ).id;
    if (chartId) {
      this.item = new PatientVitalSignRecordingAndReviewingModel();
      if (!this.item.vitalSignChartDate)
        this.item.vitalSignChartDate = moment();
      this.item.vitalSignChartId = chartId;
      var _time = new Date();
      this.item.vitalSignChartTime =
        (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) +
        ":" +
        (_time.getMinutes() < 10
          ? "0" + _time.getMinutes()
          : _time.getMinutes());

      this.item.patientId =
        this.patientVitalSignRecordingAndReviewingService.patientId;
      this.item.visitNumberId =
        this.patientVitalSignRecordingAndReviewingService.visitNumberId;
      this.item.visitTypeId =
        this.patientVitalSignRecordingAndReviewingService.visitTypeId;
      this.item.appointmentId =
        this.patientVitalSignRecordingAndReviewingService.appointmentId;
      this.item.doctorId =
        this.patientVitalSignRecordingAndReviewingService.doctorId;

      this.selectVitalSignChart(chartId, false);
    }
  }

  getVital(): Promise<any> {
    return new Promise((resolve, reject) => {
      var endDate = this.datepipe.transform(
        new Date(),
        this.common.inputMomentDateFormat
      );

      this.sharedService
        .getDataByPatientId(
          this.item.patientId,
          this.item.appointmentId,
          "00000000-0000-0000-0000-000000000000",
          "",
          endDate
        )
        .then((response: any) => {
          this.vitalSignParameterEdit =
            new PatientVitalSignRecordingAndReviewingModel();

          if (response.item1.length > 0) {
            var sortData = response.item1.sort((a, b) => {
              return (
                <any>new Date(b.displayDateTime) -
                <any>new Date(a.displayDateTime)
              );
            });
            response.item1.forEach((element) => {
              element.displayDateTime = this.datepipe.transform(
                element.vitalSignChartDate,
                this.common.inputMomentDateFormat
              );
              element.displayDateTime =
                element.displayDateTime + " " + element.vitalSignChartTime;
            });

            if (sortData[0]) {
              this.vitalSignParameterEdit = sortData[0];
              /*For height */
              var heightinc =
                this.vitalSignParameterEdit.vitalSignRecordingDetails.find(
                  (x) =>
                    x.vitalSignParameterId ==
                    "a4d8a6a8-8e8f-4f50-b591-45f96ee89605"
                );
              if (heightinc) {
                this.vitalHeightInch = heightinc.vitalValue;
              }
              var height =
                this.vitalSignParameterEdit.vitalSignRecordingDetails.find(
                  (x) =>
                    x.vitalSignParameterId ==
                    "30734a5d-b510-4603-a32d-a2c52ee4a58e"
                );
              if (height) {
                this.vitalHeight = height.vitalValue;
              }

              /*For weight */
              //var weight = this.vitalSignParameterEdit.vitalSignRecordingDetails.find(x => x.vitalSignParameterId == "5e96de92-03a5-490a-88f5-d151173671e3");
              var weight =
                this.vitalSignParameterEdit.vitalSignRecordingDetails.find(
                  (x) =>
                    x.vitalSignParameterId ==
                    "5e96de92-03a5-490a-88f5-d151173671e3"
                );
              if (weight) {
                this.vitalWeight = weight.vitalValue;
              }
            } else {
              this.vitalSignParameterEdit =
                new PatientVitalSignRecordingAndReviewingModel();
            }
            //resolve(response.item1);
            resolve("Add");
          } else resolve("Add");
        });
    });
  }

  onvitalselectvalue(event, loopindex, vitalSignChartSectionId) {
    console.log("1");
    // if (event.displayName.includes('.')) {
    //   this.item.vitalSignRecordingDetails[loopindex].vitalDefualtValue = event.displayName.split('.')[0];
    //   this.item.vitalSignRecordingDetails[this.setVitalchartSectionIndex(vitalSignChartSectionId)].vitalDefualtValue = event.displayName.split('.')[1];
    // } else {
    // }
    this.item.vitalSignRecordingDetails[loopindex].vitalDefualtValue =
      event.displayName;
    this.calculateBMI(
      event.displayName,
      this.item.vitalSignRecordingDetails[loopindex],
      loopindex
    );
  }

  calculateBMI(Value, parameterNameId, loopindex) {
    console.log("2");
    setTimeout(() => {
      this.autoSuggestionVisible[loopindex] = false;
      document
        .getElementById("myDropdown_" + loopindex)
        .classList.remove("show");
    }, 500);
    /*For Height */
    var heightName = parameterNameId.vitalActualName.replace(/[^\w\s]/gi, "");
    var compareHeightorweight = heightName.replace(/\s/g, "").toLowerCase();
    if (compareHeightorweight == "height") {
      this.vitalHeight = parameterNameId.vitalDefualtValue;
    }
    if (compareHeightorweight == "height") {
      this.vitalHeight = Value?.target?.value ? Value.target.value : Value;
    }
    /*For Wheight parameterNameId == "5e96de92-03a5-490a-88f5-d151173671e3" or "b99b49ac-de1d-4021-b77a-32c6379e5d43"  */
    if (compareHeightorweight == "weight") {
      this.vitalWeight = Value?.target?.value ? Value.target.value : Value;
    }
    var index = this.item.vitalSignRecordingDetails.findIndex(
      (x) => x.vitalActualName.toLowerCase() == "bmi"
    );
    if (this.vitalHeight && this.vitalWeight) {
      /*For height value get into feet to converstion meter */
      // var height = Number(this.vitalHeight) * 0.3048 + Number(this.vitalHeightInch) * 0.0254;
      var height = Number(this.vitalHeight);
      // var hft = this.vitalHeight ? this.vitalHeight : "" + "." + this.vitalHeightInch ? this.vitalHeightInch : "";
      //  var height = Number(hft) / 3.281;
      // height = height / 100;
      height = height * height;
      var BMI = (Number(this.vitalWeight) * 10000) / height;
      BMI = this.roundTo(BMI, 2);
      this.item.vitalSignRecordingDetails[index].vitalDefualtValue =
        BMI.toString();
    } else {
      this.item.vitalSignRecordingDetails[index].vitalDefualtValue = "";
    }
  }
  roundTo(num: number, places: number) {
    const factor = 10 ** places;
    return Math.round(num * factor) / factor;
  }

  aivitalsalgorithm(index, parameterNameId) {
    this.aivitaloptions = [];
    //Height cm "30734a5d-b510-4603-a32d-a2c52ee4a58e"
    if (parameterNameId.vitalActualName.toLowerCase() == "height") {
      this.aivitaloptions =
        this.patientConsultationSoapNotesService.aiSugessionAllData.find(
          (x) => x.name == parameterNameId.vitalActualName
        ).suggestion;
    }
    //aiweight
    else if (parameterNameId.vitalActualName.toLowerCase() == "weight") {
      this.aivitaloptions =
        this.patientConsultationSoapNotesService.aiSugessionAllData.find(
          (x) => x.name == parameterNameId.vitalActualName
        ).suggestion;
    }
    //Temperature
    else if (parameterNameId.vitalActualName.toLowerCase() == "temperature") {
      this.aivitaloptions =
        this.patientConsultationSoapNotesService.aiSugessionAllData.find(
          (x) => x.name == parameterNameId.vitalActualName
        ).suggestion;
    }
    //Heart Rate
    else if (parameterNameId.vitalActualName.toLowerCase() == "heart rate") {
      this.aivitaloptions =
        this.patientConsultationSoapNotesService.aiSugessionAllData.find(
          (x) => x.name == parameterNameId.vitalActualName
        ).suggestion;
    }
    //Blood pressure systolic
    else if (
      parameterNameId.vitalActualName.toLowerCase() ==
      "blood pressure - systolic"
    ) {
      this.aivitaloptions =
        this.patientConsultationSoapNotesService.aiSugessionAllData.find(
          (x) => x.name == parameterNameId.vitalActualName
        ).suggestion;
    }
    //Blood pressure systolic
    else if (
      parameterNameId.vitalActualName.toLowerCase() ==
      "blood pressure - diastolic"
    ) {
      this.aivitaloptions =
        this.patientConsultationSoapNotesService.aiSugessionAllData.find(
          (x) => x.name == parameterNameId.vitalActualName
        ).suggestion;
    }
    //Oxygen Saturation
    else if (
      parameterNameId.vitalActualName.toLowerCase() == "oxygen saturation"
    ) {
      this.aivitaloptions =
        this.patientConsultationSoapNotesService.aiSugessionAllData.find(
          (x) => x.name == parameterNameId.vitalActualName
        ).suggestion;
    }
    //Respiratory
    else if (
      parameterNameId.vitalActualName.toLowerCase() == "respiration rate"
    ) {
      this.aivitaloptions =
        this.patientConsultationSoapNotesService.aiSugessionAllData.find(
          (x) => x.name == parameterNameId.vitalActualName
        ).suggestion;
    }
    this.autoSuggestionData = this.aivitaloptions;
    this.autoSuggestionVisible[index] = true;
    setTimeout(() => {
      document.getElementById("myDropdown_" + index).classList.toggle("show");
    }, 200);
  }

  ngOnDestroy(): void {
    clearInterval(this.intervalId);
  }
}
