import {
  Component,
  HostListener,
  Input,
  OnInit,
  Renderer2,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { SearchModel } from "../../../models/requisitions-model";
import { PatientInfo } from "patient-service-app";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  PrintpreviewComponent,
  QrCodeViewerModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { RadiologyRequisitionModel } from "../../../models/radiology-requisition-model";
import { RadiologyRequisitionService } from "../../../services/radiology-requisition-service";
import { RejectedResponse } from "pck-api";
import { SharedService } from "../../../services/shared.service";
import { DatePipe } from "@angular/common";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { NgxPrinterService } from "ngx-printer";
import { JwtHelperService } from "@auth0/angular-jwt";
import { DomSanitizer } from "@angular/platform-browser";
import jwt_decode from "jwt-decode";
import { Router } from "@angular/router";
import { StateService } from "../../../services/state-manage-service";

@Component({
  selector: "lab-radiology-requistions",
  templateUrl: "./radiology-requisitions.component.html",
  styleUrls: ["./radiology-requisitions.component.scss", "./print-styles.css"],
})
export class RadiologyRequistionsComponent implements OnInit {
  @ViewChild("radiologyrequisitioncontent", { static: true })
  radiologyrequisitioncontent: TemplateRef<any>;
  @ViewChild("hospitall", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @ViewChild("requisitionStatus", { static: false })
  public RequisitionStatusComponent: MatSelectComponent;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("radiologycontent", { static: true })
  printModalContent: TemplateRef<any>;
  @ViewChild("preview", { static: false }) preview: PrintpreviewComponent;
  item: RadiologyRequisitionModel;
  radiologyData = new RadiologyRequisitionModel();
  mainItem: RadiologyRequisitionModel[];
  patientdetail: PatientInfo = new PatientInfo();
  approvedOn: string;
  isPagination: boolean = true;
  rights: boolean;
  @Input() isDashboard: boolean = false;
  frmdt: any = new Date();
  todt: any = new Date();
  fid: string;
  pid: string;
  selectedPatientId: string = "";
  selectedcode: string = "";
  selectedDoctor: string = "";
  selectedUser: string = "";
  RequisitionStatus: any;
  text: string = "Radiology-POS";
  patientInfo: PatientInfo = new PatientInfo();
  reqstatus: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  patientId: string = "";
  isVisibleColumn: boolean = true;
  btnVisible: boolean = false;
  userId = this.common.getTokenValue("UserId");
  itemSearch: SearchModel = new SearchModel();
  footerImage: any;
  requisitionAllStatus: any;
  labHeader: any;
  jsonvalue: any;
  contentdata: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  htmlHeaderData: any;
  htmlFooterdata: any;
  defaultfooter: boolean = true;
  crNamedata: CommonDropdownModel[] = [];
  qrcodeviewer: QrCodeViewerModel;
  mainreportviewerComponentPath: string;
  htmltopdfstring: any;
  visitNumberId: any;
  doctor: any;
  pateintIds: any;
  modulename: string;
  usertenantid = this.common.getTokenValue("TenantId");
  modalReference: NgbModalRef;
  radiologyDataDetails: any;
  registrationOn: string;
  curDate: any;
  designationName: any;
  doctorDegree: any;
  specialityData: CommonDropdownModel[] = [];
  isSign: boolean = false;
  SignatureDoctor: any;
  checkSattlementsPermission: boolean = false;
  specialityName: any;
  SignatureImageSing: any;
  facilityPrintRecord: any;
  printBy: any;
  facilityAddress: string;
  cityList: CommonDropdownModel[] = [];
  statList: CommonDropdownModel[] = [];
  countryList: CommonDropdownModel[] = [];
  printedByData: CommonDropdownModel[] = [];
  userData: CommonDropdownModel[] = [];
  referralData: CommonDropdownModel[] = [];
  precsribeByData: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];
  facilityData: any;
  htmlString: any;
  extractedSentence: any;
  facilityImage: any;
  currentdate: any;
  facilityId: any;
  configuarationData: any;
  timezoneData: any;
  isAppointment: boolean = false;
  formGroup = new FormGroup({
    facilityId: new FormControl(null),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
    VisitType: new FormControl(null),
    RequisitionStatus: new FormControl(null),
    crNumberdata: new FormControl(null),
  });
  isApiInProgress: boolean = false;
  @Input() tableListName: string = "Radiology-Requistions-list";

  constructor(
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    public radiologyService: RadiologyRequisitionService,
    public sharedServices: SharedService,
    private formValidationService: FormValidationService,
    public datepipe: DatePipe,
    private printerService: NgxPrinterService,
    public jwtHelperService: JwtHelperService,
    public sanitizer: DomSanitizer,
    private renderer: Renderer2,
    private router: Router,
    private stateService: StateService
  ) {
    this.isAppointment = true;
  }

  async ngOnInit() {
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
    await this.BindMasterData();
    this.radiologyService.fetch_Enum("RadiologyStatus").then((response) => {
      this.RequisitionStatusComponent.setDataSource(response);
      setTimeout(() => this.syncSearchFormControlsFromModel(), 0);
    });

    this.sharedServices.getFacilityList("", "").then((res) => {
      this.FacilityNameComponent.setDataSource(res.value);
      setTimeout(() => this.syncSearchFormControlsFromModel(), 0);
    });

    if (this.userId) {
      const response = await this.sharedServices.getSystemSetting(this.userId);

      if (response) {
        this.itemSearch.facilityId = response.facilityId;
        this.syncSearchFormControlsFromModel();
      }
    }
    this.sharedServices
      .getApplicationConfigurationList(
        "facilityId eq " + this.itemSearch.facilityId,
        "timezoneId"
      )
      .then((res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        this.sharedServices
          .getTimeZoneData(timeZone.TimezoneId)
          .then((timezone) => {
            this.timezoneData = timezone;
          });
      });
    this.prepareDataSource();
    this.tableComponent.refresh();

    // Ensure formGroup + gc-mat-select are aligned after async defaulting.
    setTimeout(() => this.syncSearchFormControlsFromModel(), 0);
  }

  private syncSearchFormControlsFromModel(): void {
    this.formGroup
      .get("facilityId")
      ?.patchValue(this.itemSearch.facilityId ?? null, { emitEvent: false });
    this.formGroup
      .get("RequisitionStatus")
      ?.patchValue(this.itemSearch.requisitionStatus ?? null, { emitEvent: false });

    if (this.FacilityNameComponent) {
      this.FacilityNameComponent.selected = this.itemSearch.facilityId ?? null;
    }
    if (this.RequisitionStatusComponent) {
      this.RequisitionStatusComponent.selected =
        this.itemSearch.requisitionStatus ?? null;
    }
  }

  convertToTimeZone(
    utcDateTime: Date,
    offsetHours: number,
    offsetMinutes: number
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  convertDateTimeWithTimezone(dateTime: Date): string {
    const offset = this.timezoneData.value.split(":");
    const offsetHours = offset[0];
    const offsetMinutes = offset[1];
    const selectedTimeZoneDateTime = this.convertToTimeZone(
      dateTime,
      parseInt(offsetHours),
      parseInt(offsetMinutes)
    );
    return this.datepipe.transform(
      selectedTimeZoneDateTime,
      this.common.dateTimepipeFormat
    );
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        })
    );
  }

  private async ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise(async (resolve, reject) => {
      const selectedId = this.selectedcode;
      filter.orderBy = "createdAt";
      filter.direction = "desc";

      SwalLoaderUtility.showLoader();

      const response: any = await this.radiologyService.getAllRadiology(
        filter,
        selectedId,
        this.itemSearch.facilityId,
        this.itemSearch.fromDate.toString(),
        this.itemSearch.toDate.toString(),
        this.reqstatus,
        this.pid,
        this.selectedDoctor,
        this.selectedUser
      );

      if (response.body.length > 0) {
        const crNos = response.body.map((ele: any) => ele.crNo);
        const res: any = await this.sharedServices.getPatientListDist(crNos);
        if (Array.isArray(res) && res.length > 0) {
          const patientData = res.reduce((acc: any, patient: any) => {
            if (patient.patregi) {
              acc[patient.patregi.id] = patient.patregi;
            }
            return acc;
          }, {});
          response.body.forEach((ele: any) => {
            const patientDetails = patientData[ele.crNo];
            if (patientDetails) {
              ele.patientName = `${patientDetails.firstName} ${patientDetails.lastName}`;
              ele.AgeCalculate = this.common.CalculateAgeGender(
                patientDetails.dob,
                patientDetails.gender
              );
            } else {
              ele.patientName = "";
              ele.AgeCalculate = "";
            }

            if (ele.radiologyStatus == "Requested") {
              const offset = this.timezoneData.value.split(":");
              const utcDateTime = new Date(ele.createdAt);
              const offsetHours = offset[0];
              const offsetMinutes = offset[1];
              const selectedTimeZoneDateTime = this.convertToTimeZone(
                utcDateTime,
                parseInt(offsetHours),
                parseInt(offsetMinutes)
              );
              const formattedDateTime = this.datepipe.transform(
                selectedTimeZoneDateTime,
                this.common.dateTimepipeFormat
              );

              ele.createdAt = formattedDateTime;
            } else {
              ele.createdAt = this.datepipe.transform(
                ele.createdAt,
                this.common.dateTimepipeFormat
              );
            }

            const preparedBy = this.userData.find(
              (x) => x.id === ele.createdBy
            );
            if (preparedBy) {
              if (preparedBy.displayName)
                ele.preparedBy = preparedBy.displayName;
              else ele.preparedBy = preparedBy.name;
            } else {
              ele.preparedBy = "";
            }

            const Doctor = this.precsribeByData.find(
              (x) => x.id === ele.doctorId
            );
            if (Doctor) {
              if (Doctor.displayName) ele.doctorName = Doctor.displayName;
              else ele.doctorName = Doctor.name;
            } else {
              ele.doctorName = "";
            }
          });

          this.item = response.body;
        }
      }

      this.isApiInProgress = false;
      SwalLoaderUtility.hideLoader();
      resolve(response.body);
    });
  }

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
    this.fid = event;
    this.formGroup.get("facilityId")?.patchValue(event ?? null, {
      emitEvent: false,
    });
    if (this.FacilityNameComponent) {
      this.FacilityNameComponent.selected = event ?? null;
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") {
      this.itemSearch.fromDate = datevalue;
      this.frmdt = this.itemSearch.fromDate;
    } else if (fieldName === "ToDate") {
      this.itemSearch.toDate = datevalue;
      this.todt = this.itemSearch.toDate;
    }
  }

  visitTypeChangeHandler(field: any) {
    this.itemSearch.visitType = field;
  }

  DiscountModalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.printModalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
  }

  requisitionStatusChangeHandler(field: any) {
    if (field) {
      this.reqstatus = field;
      this.itemSearch.requisitionStatus = field;
    } else {
      this.itemSearch.requisitionStatus = "";
      this.reqstatus = "";
    }
    this.formGroup
      .get("RequisitionStatus")
      ?.patchValue(this.itemSearch.requisitionStatus || null, {
        emitEvent: false,
      });
    if (this.RequisitionStatusComponent) {
      this.RequisitionStatusComponent.selected =
        this.itemSearch.requisitionStatus || null;
    }
  }

  CallBackPatientInfo(event) {
    if (event && event.patientId) {
      this.pid = event.patientId;
    } else {
      this.pid = "";
    }
  }

  clearSelection(args) {
    if (args === "clearCard") {
      this.pid = "";
      this.patientInfo = new PatientInfo();
      this.clearSelection("clearCard");
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyS':
          event.preventDefault();
          this.searchAdmission(this.itemSearch);
          break;
        case 'KeyX':
          event.preventDefault();
          this.clear();
          break;
        case 'KeyF':
          event.preventDefault();
          event.stopPropagation();
          const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
          if (searchInput) {
            searchInput.focus();
            searchInput.select();
          }
          break;
      }
    }
  }

  searchAdmission(event) {
    this.fid = event.facilityId;
    this.todt = event.toDate;
    this.frmdt = event.fromDate;
    this.pid = this.patientInfo.patientId;
    if (this.itemSearch.requisitionStatus != "") {
      this.reqstatus = this.itemSearch.requisitionStatus;
    } else {
      this.reqstatus = "";
    }

    this.tableComponent.refresh();
  }

  clear() {
    var clearText = this.translationService.translate(
      "Common.AreYouSureYouWantToClear"
    );
    Swal.fire({
      title: "Warning",
      text: clearText,
      icon: "question",
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Ok",
    }).then((result) => {
      if (result.value) {
        this.clearAll();
      }
    });
  }

  OnModalContentClose() {
    this.modalReference.close();
  }

  clearAll() {
    this.itemSearch = new SearchModel();
    this.patientInfo = new PatientInfo();
    this.fid = "";
    this.todt = new Date();
    this.frmdt = new Date();
    this.pid = "";
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();
    this.reqstatus = "";
    this.tableComponent.refresh();
    this.clearSelection("clearCard");
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "patientName") {
      if (selectedColumn) this.pid = selectedColumn.id;
      else this.pid = "";
    }

    if (event.columnName === "code") {
      if (selectedColumn) this.selectedcode = selectedColumn.id;
      else this.selectedcode = "";
    }

    if (event.columnName === "doctorName") {
      if (selectedColumn) this.selectedDoctor = selectedColumn.id;
      else this.selectedDoctor = "";
    }

    if (event.columnName === "preparedBy") {
      if (selectedColumn) this.selectedUser = selectedColumn.id;
      else this.selectedUser = "";
    }

    this.tableComponent.refresh();
  }

  actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.PatientIn",
      click: (row: any) => {
        const now = new Date();

        const year = now.getFullYear();
        const month = now.getMonth() + 1; // 1–12
        const day = now.getDate(); // 1–31

        const hours = now.getHours(); // 0–23
        const minutes = now.getMinutes(); // 0–59
        const seconds = now.getSeconds(); // 0–59

        // Optional: add leading 0 for clean formatting
        const pad = (n: number) => n.toString().padStart(2, "0");

        const formatted = `${year}-${pad(month)}-${pad(day)} ${pad(
          hours
        )}:${pad(minutes)}:${pad(seconds)}`;

        row.createdAt = formatted;
        row.radiologyStatus = "PATIENTIN";
        row.patientInTime = new Date();
        this.radiologyService.update(row).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.tableComponent.refresh();
        });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.radiologyStatus == "PATIENTIN" ||
          row.radiologyStatus == "PATIENTOUT" ||
          row.radiologyStatus == "RESULTCERTIFIED" ||
          row.radiologyStatus == "RESULTENTERED" ||
          row.radiologyStatus == "RESULTDECERTIFIED" ||
          row.radiologyStatus == "PRINT"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.PatientOut",
      click: (row: any) => {
        const now = new Date();

        const year = now.getFullYear();
        const month = now.getMonth() + 1; // 1–12
        const day = now.getDate(); // 1–31

        const hours = now.getHours(); // 0–23
        const minutes = now.getMinutes(); // 0–59
        const seconds = now.getSeconds(); // 0–59

        // Optional: add leading 0 for clean formatting
        const pad = (n: number) => n.toString().padStart(2, "0");

        const formatted = `${year}-${pad(month)}-${pad(day)} ${pad(
          hours
        )}:${pad(minutes)}:${pad(seconds)}`;

        row.createdAt = formatted;
        row.radiologyStatus = "PATIENTOUT";
        row.patientOutTime = new Date();
        this.radiologyService.update(row).then(() => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.tableComponent.refresh();
        });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.radiologyStatus == "Requested" ||
          row.radiologyStatus == "PATIENTOUT" ||
          row.radiologyStatus == "RESULTCERTIFIED" ||
          row.radiologyStatus == "RESULTENTERED" ||
          row.radiologyStatus == "RESULTDECERTIFIED" ||
          row.radiologyStatus == "PRINT"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "edit",
      title: "Serviceslist.Report",
      click: (row: any) => {
        const now = new Date();

        const year = now.getFullYear();
        const month = now.getMonth() + 1; // 1–12
        const day = now.getDate(); // 1–31

        const hours = now.getHours(); // 0–23
        const minutes = now.getMinutes(); // 0–59
        const seconds = now.getSeconds(); // 0–59

        // Optional: add leading 0 for clean formatting
        const pad = (n: number) => n.toString().padStart(2, "0");

        const formatted = `${year}-${pad(month)}-${pad(day)} ${pad(
          hours
        )}:${pad(minutes)}:${pad(seconds)}`;

        row.createdAt = formatted;
        row.radiologyStatus = "RESULTENTERED";
        this.redirectToReport(row);
        this.tableComponent.refresh();
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.radiologyStatus == "RESULTDECERTIFIED" ||
          row.radiologyStatus == "PATIENTOUT"
        ) {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.Certify",
      click: (row: any) => {
        const now = new Date();

        const year = now.getFullYear();
        const month = now.getMonth() + 1; // 1–12
        const day = now.getDate(); // 1–31

        const hours = now.getHours(); // 0–23
        const minutes = now.getMinutes(); // 0–59
        const seconds = now.getSeconds(); // 0–59

        // Optional: add leading 0 for clean formatting
        const pad = (n: number) => n.toString().padStart(2, "0");

        const formatted = `${year}-${pad(month)}-${pad(day)} ${pad(
          hours
        )}:${pad(minutes)}:${pad(seconds)}`;

        row.createdAt = formatted;
        row.radiologyStatus = "RESULTCERTIFIED";
        this.redirectToReport(row);
        this.tableComponent.refresh();
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.radiologyStatus == "Requested" ||
          row.radiologyStatus == "PATIENTIN" ||
          row.radiologyStatus == "PATIENTOUT" ||
          row.radiologyStatus == "PRINT" ||
          row.radiologyStatus == "RESULTCERTIFIED" ||
          row.radiologyStatus == "RESULTDECERTIFIED"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.DeCertify",
      click: (row: any) => {
        const now = new Date();

        const year = now.getFullYear();
        const month = now.getMonth() + 1; // 1–12
        const day = now.getDate(); // 1–31

        const hours = now.getHours(); // 0–23
        const minutes = now.getMinutes(); // 0–59
        const seconds = now.getSeconds(); // 0–59

        // Optional: add leading 0 for clean formatting
        const pad = (n: number) => n.toString().padStart(2, "0");

        const formatted = `${year}-${pad(month)}-${pad(day)} ${pad(
          hours
        )}:${pad(minutes)}:${pad(seconds)}`;

        row.createdAt = formatted;
        this.btnVisible = true;
        row.radiologyStatus = "RESULTDECERTIFIED";
        if (row.id) {
          this.radiologyService.getRadiology(row.id).then((radio) => {
            let count: number = 1;
            row.deCertifyCount = radio.deCertifyCount + count;
            row.lastDecertifyDateTime = new Date();
            row.lastDecertifyUserId = this.userId;
            this.radiologyService.update(row).then(() => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate("Common.UpdateMsg")
              );
              this.tableComponent.refresh();
            });
          });
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.radiologyStatus == "Requested" ||
          row.radiologyStatus == "PATIENTIN" ||
          row.radiologyStatus == "PATIENTOUT" ||
          row.RadiologyStatus == "PRINT" ||
          row.radiologyStatus == "RESULTENTERED" ||
          row.radiologyStatus == "RESULTDECERTIFIED"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "print",
      title: "Common.Print",
      click: async (row: any) => {
        await this.BindMasterData().then(async () => {
          var token, decoded;
          token = localStorage.getItem("access_token");
          decoded = jwt_decode(token);
          if (decoded.employeeId != "00000000-0000-0000-0000-000000000000") {
            const referredByResponse =
              await this.sharedServices.getReferredByList();
            this.printedByData = referredByResponse.filter(
              (x) => x.id == decoded.employeeId
            );
            row.printBy = this.printedByData[0]
              ? this.printedByData[0].displayName
              : decoded.idp;
            row.currentdate = this.datepipe.transform(
              new Date(),
              this.common.dateTimepipeFormat
            );
            row.radiologyStatus = "PRINT";
          }

          const res: any = await this.sharedServices.getPatientregistration(row.crNo);
          this.patientdetail = res.patregi;
          row.age = this.common.CalculateAgeGender(
            this.patientdetail.dob,
            this.patientdetail.gender
          );

          const responseRadiology = await this.radiologyService.getRadiology(row.id);
          this.radiologyData = responseRadiology;
          row.service = this.radiologyData.name;
          this.htmlString = this.radiologyData.resultData;

          row.approvedOn = this.convertDateTimeWithTimezone(new Date(responseRadiology.certifyDateTime));
          row.registrationOn = this.convertDateTimeWithTimezone(new Date(responseRadiology.entryDateTime));
          // row.curDate = this.convertDateTimeWithTimezone(new Date());
          row.curDate = this.datepipe.transform(
            new Date(),
            this.common.dateTimepipeFormat
          );
          row.visitNumberId = responseRadiology.code;

          const doctor = await this.sharedServices.getEmployee(
            responseRadiology.doctorId
          );
          row.doctorName = doctor.name;
          row.registration = doctor.code;

          const employeeResponse =
            await this.sharedServices.getEmployee(decoded.employeeId);
          if (employeeResponse?.employeeProfessionalDetail != null) {
            if (
              employeeResponse?.employeeProfessionalDetail
                .designation ===
              "00000000-0000-0000-0000-000000000000" ||
              employeeResponse.employeeProfessionalDetail.designation ==
              undefined
            ) {
              row.designationName = "";
            } else {
              row.designationName =
                employeeResponse.employeeProfessionalDetail.designation;
            }
            if (employeeResponse.employeeEducationDetail.length > 0) {
              row.doctorDegree = "";
              employeeResponse.employeeEducationDetail.forEach(
                (element) => {
                  row.doctorDegree += element.degree + ", ";
                }
              );
            }
          }

          if (employeeResponse.employeeProfessionalDetail != null) {
            if (
              employeeResponse.employeeProfessionalDetail
                .specialityId ===
              "00000000-0000-0000-0000-000000000000" ||
              undefined
            ) {
              row.specialityName = "";
            } else {
              if (this.specialityData) {
                row.specialityName = this.specialityData.find(
                  (x) =>
                    x.id ===
                    employeeResponse.employeeProfessionalDetail
                      .specialityId
                )
                  ? this.specialityData.find(
                    (x) =>
                      x.id ===
                      employeeResponse.employeeProfessionalDetail
                        .specialityId
                  ).displayName
                  : "";
              }
            }
          }

          if (employeeResponse.employeeBiometrics != null) {
            const Signature = employeeResponse.employeeBiometrics.find(
              (x) => x.biometricsType == "SIGNATURE"
            );
            if (Signature) {
              const SignaturePath = JSON.parse(Signature.filePath);
              if (SignaturePath.ImagePath) {
                row.isSign = true;
                this.SignatureDoctor = SignaturePath.ImagePath;
                row.SignatureImageSing =
                  this.sanitizer.bypassSecurityTrustUrl(
                    this.SignatureDoctor
                  );
              } else {
                row.isSign = false;
              }
            } else {
              row.SignatureImageSing = null;
              row.isSign = false;
            }
          }

          const fac = this.facilityData.find(
            (x) => x.id === row.facilityId
          );
          if (fac) {
            row.facility2 = fac.displayName;
            row.address1 = fac.facilityAddress.addressLine1;
            row.address2 = fac.facilityAddress.addressLine2;
            const cities = this.cityList.find(
              (x) => x.id === fac.facilityAddress.city
            );
            row.city2 =
              cities.displayName +
              "," +
              fac.facilityAddress.zipcode +
              "," +
              fac.facilityAddress.emailId;
            row.email2 = fac.facilityAddress.emailId;
          }

          const facilityResponse =
            await this.sharedServices.getFacility(row.facilityId);
          this.facilityPrintRecord = facilityResponse;
          if (facilityResponse.base64LogoString != null) {
            this.facilityPrintRecord.facilityLogo =
              this.sanitizer.bypassSecurityTrustUrl(
                facilityResponse.base64LogoString
              );
          }

          if (facilityResponse.base64LetterHead) {
            row.facilityImage = this.sanitizer.bypassSecurityTrustUrl(
              facilityResponse.base64LetterHead
            );
          } else {
            row.facilityImage = "";
          }

          if (facilityResponse.base64FooterHead) {
            row.footerImage = this.sanitizer.bypassSecurityTrustUrl(
              facilityResponse.base64FooterHead
            );
          } else {
            row.footerImage = "";
          }

          row.currentdate = this.datepipe.transform(
            new Date(),
            this.common.dateTimepipeFormat
          );
          row.facilityAddress = this.sanitizer.bypassSecurityTrustUrl(
            this.facilityPrintRecord.facilityLogo
          );

          // Build self-contained HTML and print in new window (same pattern as Lab module)
          this.printRadiologyReport(row);
        });
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.radiologyStatus == "Requested" ||
          row.radiologyStatus == "PATIENTIN" ||
          row.radiologyStatus == "PATIENTOUT" ||
          row.radiologyStatus == "RESULTDECERTIFIED"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
  ];

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedServices.getStatetViseCityList("", ""),
        this.sharedServices.getCountryList("", ""),
        this.sharedServices.getStateList("", ""),
        this.sharedServices.fetctOdataspecialityData("", ""),
        this.sharedServices.fetchFacilityOdata(
          "",
          "id,name,displayName,locationId",
          true,
          "facilityAddress"
        ),
        this.sharedServices.getuserlist(),
        this.sharedServices.getReferralss("", ""),
        this.sharedServices.getdoctorlist(),
      ]).then(function (response: any) {
        current.cityList = response[0].value;
        current.countryList = response[1].value;
        current.statList = response[2].value;
        current.specialityData = response[3].value;
        current.facilityData = response[4].value;
        current.userData = response[5];
        current.referralData = response[6].value;
        current.doctorData = response[7];
        current.precsribeByData = current.referralData.concat(
          current.doctorData
        );
        resolve();
      });
    });
  }

  public async save() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) {
      return;
    }

    if (this.item.id) {
      this.radiologyService.update(this.item).then(
        () => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.radiologyService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  decodeURI(patientId, requisitionId, facilityId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "lab";
      var reportId = requisitionId;
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedServices
        .getEncodeDatareportdata(
          this.modulename,
          reportId,
          this.usertenantid,
          "false"
        )
        .then((reportresponse) => {
          this.qrcodeviewer = reportresponse;
          resolve(this.qrcodeviewer);
        });
    });
  }

  printRadiologyReport(row: any) {
    const safeHtml = this.cleanHtml(this.htmlString || '');
    const facilityLogoSrc = this.facilityPrintRecord?.base64LogoString || '';
    const letterHeadSrc = this.facilityPrintRecord?.base64LetterHead || '';
    const footerHeadSrc = this.facilityPrintRecord?.base64FooterHead || '';
    const signatureSrc = this.SignatureDoctor || '';

    const headerHtml = letterHeadSrc
      ? `<img src="${letterHeadSrc}" style="width:100%;height:90px;" />`
      : (facilityLogoSrc
        ? `<div style="display:flex;align-items:flex-start;margin-bottom:5px;">
             <img src="${facilityLogoSrc}" style="width:150px;height:100px;margin-right:20px;" />
             <div style="text-align:right;flex:1;">
               <h3 style="margin:0;font-size:16pt;font-weight:bold;">${row.facility2 || ''}</h3>
               <p style="margin:2px 0;font-size:12pt;">${row.address1 || ''}</p>
               <p style="margin:2px 0;font-size:12pt;">${row.address2 || ''}</p>
               <p style="margin:2px 0;font-size:12pt;">${row.city2 || ''}</p>
             </div>
           </div>`
        : '');

    const patientName = `${this.patientdetail.firstName || ''} ${this.patientdetail.middleName || ''} ${this.patientdetail.lastName || ''}`.trim();

    const printHtml = `<!DOCTYPE html>
<html><head><title>Radiology Report</title>
<style>
  @page { size: A4; margin: 10mm 10mm 30mm 10mm; }
  body { font-family: 'Open Sans', Arial, sans-serif; font-size: 12pt; line-height: 1.4; margin: 0; padding: 15px; color: #333; }
  .print-header { margin-bottom: 10px; }
  .patient-info { margin-bottom: 15px; border: 1px solid #ddd; padding: 5px 7px; }
  .patient-details-table { width: 100%; font-size: 12px; border-collapse: collapse; }
  .patient-details-table td { padding: 4px 6px; vertical-align: top; }
  .patient-details-table .label { font-weight: bold; width: 12%; white-space: nowrap; }
  .patient-details-table .colon { width: 2%; text-align: center; }
  .patient-details-table .value { width: 30%; padding-left: 10px; }
  .service-title { text-align: center; margin: 8px 0; font-weight: bold; }
  .report-content { width: 100%; margin-top: 10px; }
  .report-end { text-align: center; margin: 20px 0; font-weight: bold; }
  .signature-section { margin-top: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
  .signature-img { width: 150px; height: 50px; }
  .doctor-info { text-align: right; font-size: 11pt; }
  .printpage-footer { text-align: center; font-size: 10pt; padding-top: 4px; border-top: 1px solid #ddd; margin-top: 20px; }
  .footer-img { width: 100%; height: 60px; margin-top: 4px; }
  p, h1, h2, h3, h4, h5, h6, table, pre { page-break-inside: avoid; break-inside: avoid; }
</style>
</head><body>
  <div class="print-header">${headerHtml}</div>
  <div class="patient-info">
    <table class="patient-details-table">
      <tr>
        <td class="label"><strong>Patient Name</strong></td><td class="colon">:</td>
        <td class="value">${patientName}</td>
        <td class="label"><strong>Registration on</strong></td><td class="colon">:</td>
        <td class="value">${row.registrationOn || ''}</td>
      </tr>
      <tr>
        <td class="label"><strong>Age/Gender</strong></td><td class="colon">:</td>
        <td class="value">${row.age || ''}</td>
        <td class="label"><strong>Approved on</strong></td><td class="colon">:</td>
        <td class="value">${row.approvedOn || ''}</td>
      </tr>
      <tr>
        <td class="label"><strong>Requisition ID</strong></td><td class="colon">:</td>
        <td class="value">${row.visitNumberId || ''}</td>
        <td class="label"><strong>Printed on</strong></td><td class="colon">:</td>
        <td class="value">${row.curDate || ''}</td>
      </tr>
      <tr>
        <td class="label"><strong>Referred By</strong></td><td class="colon">:</td>
        <td class="value">${row.doctorName || ''}</td>
        <td colspan="3"></td>
      </tr>
    </table>
  </div>
  <div class="service-title"><h4>${row.service || ''}</h4></div>
  <div class="report-content">${safeHtml}</div>
  <div class="report-end"><p>---------- End Of Report ----------</p></div>
  ${row.doctorName ? `<div class="signature-section">
    ${signatureSrc ? `<div><img src="${signatureSrc}" class="signature-img" /></div>` : ''}
    <div class="doctor-info">
      <strong>${row.doctorName || ''}</strong><br>
      ${row.doctorDegree ? `<span>${row.doctorDegree}</span><br>` : ''}
      ${row.specialityName ? `<span>(${row.specialityName})</span>` : ''}
      ${row.registration ? `<span>(${row.registration})</span>` : ''}
    </div>
  </div>` : ''}
  <div class="printpage-footer">
    ${footerHeadSrc ? `<img src="${footerHeadSrc}" class="footer-img" />` : ''}
  </div>
</body></html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printHtml);
      printWindow.document.close();
      // Wait for images/fonts to load then print
      const triggerPrint = () => {
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
          printWindow.close();
        }, 500);
      };
      if (printWindow.document.readyState === 'complete') {
        triggerPrint();
      } else {
        printWindow.onload = triggerPrint;
      }
    }
  }

  RadiologyReportModalpopup(row) {
    this.radiologyDataDetails = row;
    this.modalReference = this.common.OpenNgbModal(
      this.radiologyrequisitioncontent,
      false,
      true,
      null,
      "lg",
      "d-none"
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { }
    );
    // Print call removed - now handled in the print action click method
  }

  redirectToReport(row: RadiologyRequisitionModel) {
    this.item = row;
    this.item.id = row.id;
    this.stateService.setReportData(row);
    localStorage.setItem("service", JSON.stringify(row));
    this.router.navigate([
      "laboratory/radiologyrequisitions/report/",
      row.id,
      row.radiologyStatus,
    ]);
  }

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  createInvoice() {
    var tokenPermission = this.common.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "CB" ||
          x.Name == "Billing & Sattlements" ||
          x.Name == "Billing Dashboard"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.common.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
    if (this.checkSattlementsPermission == true) {
      this.router.navigate(["accounts/invoice/create/radiology", true]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  ngOnDestroy() {
    sessionStorage.removeItem("reportData");
  }

  cleanHtml(html: string) {
    let cleaned = html;

    // Remove MS Word junk
    cleaned = cleaned.replace(/class="MsoNormal"/g, "");
    cleaned = cleaned.replace(/<o:p>.*?<\/o:p>/g, "");
    cleaned = cleaned.replace(/mso-[^:;">]+:[^;"]+;?/g, "");

    // Remove excessive <br> and empty div
    cleaned = cleaned.replace(/<p[^>]*><br><\/p>/g, "");
    cleaned = cleaned.replace(/<div><br><\/div>/g, "");

    // Remove margins (inches)
    cleaned = cleaned.replace(/margin-left:[^;"]+;/g, "margin-left:0;");
    cleaned = cleaned.replace(/text-indent:[^;"]+;/g, "");

    // Remove unsupported fonts
    cleaned = cleaned.replace(/font-family:[^;"]+;/g, "font-family: Arial;");

    // Normalize font-size
    cleaned = cleaned.replace(/font-size:[^;"]+;/g, "font-size: 12pt;");

    return cleaned;
  }

  async processContentForPageBreaks(
    containerDiv: HTMLElement,
    headerHtml: string = ""
  ) {
    await this.waitForContentLoad(containerDiv);

    const wrapper = document.createElement("div");
    wrapper.style.width = "100%";

    const createPage = (includeHeader: boolean = false) => {
      const p = document.createElement("div");
      p.className = "page";
      p.style.paddingBottom = "120px";

      if (includeHeader && headerHtml) {
        p.innerHTML = headerHtml;
      }

      return p;
    };

    let currentPage = createPage();
    wrapper.appendChild(currentPage);
    const pageHeight = 700; // Approximate page height

    const nodes = Array.from(containerDiv.childNodes) as Node[];

    for (let node of nodes) {
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim() === "")
        continue;

      const clone = node.cloneNode(true) as HTMLElement;
      currentPage.appendChild(clone);

      // Check if page overflows
      if (currentPage.scrollHeight > pageHeight) {
        currentPage.removeChild(clone);
        currentPage = createPage(true); // New page with header
        wrapper.appendChild(currentPage);
        currentPage.appendChild(clone);
      }

      if (clone instanceof HTMLElement) {
        clone.style.pageBreakInside = "avoid";
        clone.style.breakInside = "avoid";
      }
    }

    containerDiv.innerHTML = "";
    Array.from(wrapper.childNodes).forEach((n) => containerDiv.appendChild(n));

    await new Promise((r) => setTimeout(r, 120));
  }

  waitForContentLoad(containerDiv: HTMLElement): Promise<void> {
    return new Promise(async (resolve) => {
      // wait for fonts (if supported)
      try {
        if ((document as any).fonts && (document as any).fonts.ready) {
          await (document as any).fonts.ready;
        }
      } catch (e) {
        /* ignore */
      }

      // wait for images
      const images: HTMLImageElement[] = Array.from(
        containerDiv.querySelectorAll("img")
      );
      if (images.length === 0) {
        // micro delay so reflow is stable
        return setTimeout(() => resolve(), 60);
      }

      let loaded = 0;
      const onLoadOrError = () => {
        loaded++;
        if (loaded === images.length) resolve();
      };
      images.forEach((img) => {
        if (img.complete) onLoadOrError();
        else {
          img.addEventListener("load", onLoadOrError);
          img.addEventListener("error", onLoadOrError);
        }
      });

      // Fallback timeout to avoid waiting forever
      setTimeout(() => resolve(), 2500);
    });
  }
}
