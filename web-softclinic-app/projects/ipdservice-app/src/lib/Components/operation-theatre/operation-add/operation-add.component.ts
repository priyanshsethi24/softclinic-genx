import { DatePipe } from "@angular/common";
import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { CalendarViewComponent } from "pck-calendarview-app";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import {
  AvailabilityDetailsModel,
  NonAvailabilityDetailsModel,
  OperationAddModel,
  OperationCalendarModel,
} from "../../../models/operation-theatre-model";
import { SharedService } from "../../../services/SharedService";
import momentImported from "moment";
import { OperationtheatreService } from "../../../services/operationtheatre-service";
import { RejectedResponse } from "pck-api";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { OperationListComponent } from "../operation-list/operation-list.component";
const moment = momentImported;
@Component({
  selector: "ipd-operation-add",
  templateUrl: "./operation-add.component.html",
  styleUrls: ["./operation-add.component.css"],
})
export class OperationAddComponent implements OnInit {
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("calendarcontent") calendarComponent: CalendarViewComponent;
  @ViewChild("slotDetailModalContent") slotDetailModalContent: TemplateRef<any>;
  @Output() refreshList: EventEmitter<void> = new EventEmitter<void>();

  @Input() callBackRequired: boolean;
  @Input() formItem: OperationCalendarModel;
  @Input() Operationdata: OperationAddModel = new OperationAddModel();
  @Output() childComponentRefresh = new EventEmitter<any>();
  modalReference: NgbModalRef;
  item: OperationAddModel = new OperationAddModel();
  patientData: any;

  WeekDays: any = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  diffTime: number = 15;
  view: string = "week";
  viewDate: Date = new Date();
  daysCount: number = 7;
  // item: OperationAddModel = new OperationAddModel();
  doctorData: CommonDropdownModel[] = [];
  AnesthesiologistData: CommonDropdownModel[] = [];
  procedureData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  clinicData: any[] = [];
  cliniDisplayData: CommonDropdownModel[] = [];
  visitNumberVisitIdDisebled: boolean = false;
  isVisibilitySelectPatient: boolean = false;
  hideVisibilityAddPatient: boolean = false;
  text: string = "Pharmacy-POS";
  submitted: boolean = false;
  patientType: string = "IPD";
  isEditModeOn: boolean = false;
  isDisableOperationDate: boolean = false;

  formGroup: FormGroup;
  filter = new Filter();

  RCNonAvilableData: NonAvailabilityDetailsModel[] = [];
  RCAvilableData: AvailabilityDetailsModel;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  invName: string;
  maxTime: any = "19:00";

  constructor(
    private formValidationService: FormValidationService,
    private modal: NgbModal,
    private commonMethod: CommonMethod,
    public datepipe: DatePipe,
    public sharedservice: SharedService,
    public operationservice: OperationtheatreService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
  ) {}

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    /*     if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      if (this.modalReference) {
        const saveButton = document.querySelector('.modal.show button[type="submit"]') as HTMLElement;
        if (saveButton) saveButton.click();
      }
    } else */ if (
      event.altKey &&
      event.shiftKey &&
      event.key.toUpperCase() === "X"
    ) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit(): void {
    if (this.callBackRequired) {
      this.view = "day"; //On Dashboard Day view open
    }
    this.item.operationStatus = "SCHEDULED";
    /*this.sharedservice.geConsultingDoctorList().then((response) => {
      this.doctorData = response;
      //if (this.doctorData && this.doctorData.length > 0)
      // this.employeeId = this.commonMethod.getTokenValue("employeeId");
    });

    this.sharedservice.fetchOdataServices("serviceType eq 'Procedure'", '*').then((response) => {
      console.log(response)
    }):*/

    // if(this.Operationdata.id) {
    //   this.setData(this.Operationdata);
    // }

    this.bindFormGroup();
    this.BindData();
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.searching = true;
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve, reject) => {
              term = term.toLowerCase();
              this.BindMasterSearchData(term).then(() => {
                resolve(this.procedureData);
                return this.procedureData;
              });
            }),
      ),
      catchError(() => {
        //this.searchFailed = true;
        //this.searching = false;
        return [];
      }),
    );

  bindFormGroup() {
    this.formGroup = new FormGroup({
      code: new FormControl(null),
      name: new FormControl(null),
      patientId: new FormControl(null),
      facilityId: new FormControl(null),
      departmentId: new FormControl(null),
      clinicId: new FormControl("", Validators.required),
      doctorId: new FormControl("", Validators.required),
      operationStartTime: new FormControl("", Validators.required),
      operationEndTime: new FormControl("", Validators.required),
      operationDate: new FormControl("", Validators.required),
      serviceId: new FormControl("", Validators.required),
      operationStatus: new FormControl("", Validators.required),
      anesthesiologistId: new FormControl(""),
      anaesthesia: new FormControl(""),
      remark: new FormControl(null),
    });
  }

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.fetchOdataServices(
          "ServiceTypeId eq f9a5df85-d9f4-4638-8d37-1a6817c6e151 and contains(tolower((name)),tolower('" +
            term +
            "'))",
          "*",
        ),
      ]).then(function (response: any) {
        current.procedureData = response[0].value;
        resolve();
      });
    });
  }

  private BindData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.geConsultingDoctorList(),
        //this.sharedservice.fetchOdataServices("ServiceTypeId eq f9a5df85-d9f4-4638-8d37-1a6817c6e151", '*'),
        this.sharedservice.fetch_Enum_Operationstatus("OperationStatus"),
        this.sharedservice.getClinicList("locationTypeId eq 'CLINIC' ", ""),
        this.sharedservice.getEmployeeListByEmployeeType(
          "528ea1ce-2eae-4423-a7bb-6c30f39d1b70",
        ), // EmployeeType-Anaesthetist
      ]).then(function (response: any) {
        current.doctorData = response[0];
        // current.procedureData = response[1].value;
        current.statusData = response[1];
        current.cliniDisplayData = response[2].value;
        current.AnesthesiologistData = response[3];
        resolve();
      });
    });
  }

  setDropData() {
    if (this.formItem) {
      if (this.item.departmentId == "" || this.item.departmentId == undefined) {
        this.item.departmentId = this.formItem.departmentId;
      }
      if (this.item.facilityId == "" || this.item.facilityId == undefined) {
        this.item.facilityId = this.formItem.hospital;
      }
      if (this.item.clinicId == "" || this.item.clinicId == undefined) {
        this.item.clinicId = this.formItem.clinicId;
        this.clinicData = [];
        this.sharedservice
          .getClinicRC(
            "facilityId eq " +
              this.item.facilityId +
              " and calendarForId eq 'OT_OPERATION_THEATER'",
            "id,name,displayName,departmentId,clinicId",
          )
          .then((response) => {
            response.value = response.value.filter(
              (thing, i, arr) =>
                arr.findIndex(
                  (t) =>
                    t.clinicId === thing.clinicId &&
                    t.departmentId == thing.departmentId &&
                    t.name,
                ) === i,
            );

            response.value.forEach((element) => {
              if (
                this.cliniDisplayData &&
                element.clinicId != "00000000-0000-0000-0000-000000000000" &&
                this.cliniDisplayData.length > 0
              ) {
                var data = this.cliniDisplayData.find(
                  (x) => x.id == element.clinicId,
                )
                  ? this.cliniDisplayData.find((x) => x.id == element.clinicId)
                      .displayName
                  : "";
                if (data) {
                  element.displayName = data;
                  element.name = data;
                }
              }
            });
            this.clinicData = response.value;
            console.log(response);
          });
      }
      if (this.item.doctorId == "" || this.item.doctorId == undefined) {
        this.item.doctorId = this.formItem.primaryConsultant;
      }
      if (this.item.facilityId == "" || this.item.facilityId == undefined) {
        this.item.facilityId = this.formItem.hospital;
      }
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "operationDate") {
      this.item.operationDate = datevalue;
    }
  }

  onTimeValueChange(field) {
    const start = this.item.operationStartTime;
    const end = field.value;

    if (!start) {
      this.formValidationService.showFailerToast(
        "Please first select operation start time",
      );
      this.item.operationEndTime = "";
      this.formGroup.controls["operationEndTime"].setValue("");
      return;
    }

    // Parse time strings assuming format HH:mm (e.g., "11:30")
    const [startHours, startMinutes] = start.split(":").map(Number);
    const [endHours, endMinutes] = end.split(":").map(Number);

    const startDate = new Date();
    startDate.setHours(startHours, startMinutes, 0, 0);

    const endDate = new Date();
    endDate.setHours(endHours, endMinutes, 0, 0);

    // Validate that end time is after start time
    if (endDate <= startDate) {
      this.formValidationService.showFailerToast(
        "Invalid time: End time must be after Start time",
      );
      this.item.operationEndTime = "";
      this.formGroup.controls["operationEndTime"].setValue("");
      return;
    }

    // If valid, set the value
    this.item.operationEndTime = end;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  selectdoctorIds(event) {
    this.item.doctorId = event?.id
      ? event.id
      : "00000000-0000-0000-0000-000000000000";

    if (
      !this.isEditModeOn &&
      this.item.operationStartTime &&
      this.item.operationEndTime
    ) {
      this.item.operationStartTime = "";
      this.item.operationEndTime = "";
      this.formGroup.controls["operationStartTime"].setValue("");
      this.formGroup.controls["operationEndTime"].setValue("");
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  selectanesthesiologistName(event) {
    this.item.anesthesiologistId = event?.id
      ? event.id
      : "00000000-0000-0000-0000-000000000000";
  }

  selectService(event) {
    this.item.serviceId = event.item.id;
  }

  selectStatus(event) {
    this.item.operationStatus = event;
  }

  selectChangeclinicId(id) {
    this.item.clinicId = id;
  }

  async setOperationDate(
    event: any,
    actionType?: string,
    pateintId?: string,
    doctorId?: string,
    facilityid?: string,
    data?: OperationAddModel,
  ) {
    this.setDropData();
    //this.isVisibilitySelectPatient = true;
    //this.hideVisibilityAddPatient = false;
    //this.flag = 1;
    //this.step = 0;
    if (!this.item?.id) {
      this.item.serviceId = "";
      this.item.serviceName = "";
      this.invName = "";
      this.item.clinicId = "";
    }

    if (actionType != "Edit") {
      this.item.operationStatus = "SCHEDULED";
      this.item.operationDate = this.datepipe.transform(
        event,
        this.commonMethod.inputMomentDateFormat,
      );
      var eventDate = new Date(event);
      var getHours = event.getHours();
      var getMinutes = event.getMinutes();
      if (getHours < 10) {
        getHours = "0" + getHours;
      }
      // this.item.operationTime = getHours + ":" + (getMinutes < 10 ? "0" + getMinutes : getMinutes);
      var addMinutes = Number(this.diffTime);
      if (Number(this.diffTime) == 60) {
        var addHours = Number(this.diffTime) / 60;
        eventDate.setHours(getHours + addHours);
      } else {
        eventDate.setMinutes(getMinutes + Number(this.diffTime));
      }
    }

    if (actionType == "Edit") {
      // this.isVisibilitySelectPatient = true;
      // this.hideVisibilityAddPatient = true;

      this.bindFormGroup();
      this.BindData();
      await this.setData(data);
    }

    //this.item.operationTime = eventDate.getHours() + ":" + (eventDate.getMinutes() < 10 ? "0" + eventDate.getMinutes() : eventDate.getMinutes());
    /*this.item.appointmentRecursive.startTime = this.item.startTime;
    this.item.appointmentRecursive.endTime = this.item.endTime;
    if(this.calendarVisibility) {
      this.setDisplayNameHeader();
    } else
      this.displayClinic(this.item.departmentId);
    if (actionType && pateintId && actionType.toLowerCase() == "consultationdashboard") {
      await this.getPateint(pateintId);
      this.LoadPreviousAppointmentList(pateintId, "getLastRecord");
    }
    if(facilityid != '') {
      this.setServiceData(facilityid, 'getLastRecord');
    }*/

    // if(doctorId) {
    //   this.item.doctorId = doctorId;
    // }
    this.appointmentModalpopup();
  }

  appointmentModalpopup() {
    /*this.EnableDisableFormGroup();
    this.setDefaultBlank();
    this.OutPatientChange.emit({ IsEditMode: this.IsEditMode, IsCancelMode: this.IsCancelMode });
    if(!this.item.id) {
      this.item.serviceId = "0ade0c5b-9851-4418-8e53-75c580fb44f4";
      if (this.calendarVisibility)
        this.OutPatientItem.serviceId = "0ade0c5b-9851-4418-8e53-75c580fb44f4";
    }*/
    console.log(this.item);
    //if ((!this.calendarVisibility || (this.OutPatientItem.clinicId && this.OutPatientItem.departmentId && this.OutPatientItem.hospital && this.OutPatientItem.primaryConsultant && this.OutPatientItem.serviceId) || (this.item.clinicId && this.item.departmentId && this.item.facilityId && this.item.doctorId && this.item.serviceId))) {
    var modalpopup = this.commonMethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      this.formGroup,
      "lg",
      "appointment-custom",
    );
    modalpopup.result.then(
      () => {},
      (resolve) => {
        console.log(resolve);
        this.OnModalContentClose();
        this.resetupModal();
        //this.visitNumberVisitIdDisebled = false;
      },
    );
    /*if(this.perfectScroll) {
      this.perfectScroll.directiveRef.update();
      this.perfectScroll.directiveRef.scrollToBottom(0, 100);
    }*/
    //}
  }

  OnModalContentClose() {
    this.modalClose("operationsection", "cancel");
    this.formGroup.markAsUntouched();
  }

  modalClose(content, action) {
    if (content === "recurrencecontent" && action === "submit") {
      this.submitted = true;
      /*if(this.recursiveformGroup.invalid) {
        this.IsValidDate(this.item.appointmentRecursive.startDate, 'startTime');
        this.IsValidDate(this.item.appointmentRecursive.endDate, 'endDate');
        return;
      }
      this.item.endTime = this.item.appointmentRecursive.endTime;
      this.modalReference.close(content);*/
    } else if (content === "recurrencecontent" && action === "cancel") {
      //this.item.appointmentRecursive = new AppointmentRecursive();
      this.modalReference.close(content);
    } else if (content === "operationsection" && action === "cancel") {
      this.item.patientId = "";
      this.item.operationStatus = "";
      this.onCancel();
    }
  }

  async setData(data: OperationAddModel) {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      this.item.id = data.id;
      this.item.patientId = data.patientId;
      const dateObj = this.convertToISO(data.operationDate);
      if (dateObj) {
        const formattedDate = dateObj.toISOString().split("T")[0] + "T00:00:00";
        this.item.operationDate = formattedDate;
      }
      this.item.serviceId = data.serviceId;
      this.item.serviceName = data.serviceName;
      this.invName = data.serviceName;
      this.item.doctorId = data.doctorId;
      this.item.clinicId = data.clinicId;
      this.item.operationStatus = this.statusData.find(
        (x) => x.displayName == data.operationStatus,
      ).id;
      this.item.operationStartTime = this.convertTo24HourFormat(
        data.operationStartTime,
      );
      this.item.operationEndTime = this.convertTo24HourFormat(
        data.operationEndTime,
      );
      this.item.remark = data.remark;
      this.item.patientName = data.patientName;
      this.item.anesthesiologistId = data.anesthesiologistId;
      this.item.anaesthesia = data.anaesthesia;
      // this.invName = this.item.serviceId;
      this.formGroup.controls["serviceId"].setValue(this.item.serviceId);
      this.formGroup.controls["doctorId"].setValue(this.item.doctorId);
      this.formGroup.controls["clinicId"].setValue(this.item.clinicId);
      this.formGroup.controls["operationStatus"].setValue(
        this.item.operationStatus,
      );
      this.formGroup.controls["operationStartTime"].setValue(
        this.item.operationStartTime,
      );
      this.formGroup.controls["operationEndTime"].setValue(
        this.item.operationEndTime,
      );
      this.formGroup.controls["remark"].setValue(this.item.remark);
      this.formGroup.controls["anesthesiologistId"].setValue(
        this.item.anesthesiologistId,
      );
      this.formGroup.controls["anaesthesia"].setValue(this.item.anaesthesia);
      //this.formGroup.controls['operationDate'].setValue(this.item.operationDate);

      this.isDisableOperationDate = true;

      this.formGroup.controls["clinicId"].disable();
      if (this.item.operationStatus != "SCHEDULED") {
        this.formGroup.controls["doctorId"].disable();
        this.formGroup.controls["serviceId"].disable();
        this.formGroup.controls["operationStatus"].disable();
        this.formGroup.controls["anesthesiologistId"].disable();
        this.formGroup.controls["anaesthesia"].disable();
        this.formGroup.controls["remark"].disable();
        this.isEditModeOn = true;
      }

      if (this.item.operationStatus == "SCHEDULED") {
        this.isEditModeOn = false;
      }

      // this.item.doctorId = this.doctorData.find(x => x.id == data.doctorId).id;
      await this.setPatientCRNumber(this.item.patientId);
      this.visitNumberVisitIdDisebled = true;
    } catch (error) {
      console.error(error);
    } finally {
      SwalLoaderUtility.hideLoader(); // ✅ Always close the loader
    }
  }

  private convertTo24HourFormat(time: string): string {
    return moment(time, ["h:mm A"]).format("HH:mm");
  }

  convertToISO(dateStr: string): Date | null {
    const parts = dateStr.split("/");
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10) + 1;
      const month = parseInt(parts[1], 10) - 1; // JavaScript months are 0-based
      const year = parseInt(parts[2], 10);

      const date = new Date(year, month, day);

      // Check if the date is valid
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
    return null;
  }

  private async setPatientCRNumber(patientId: any): Promise<void> {
    SwalLoaderUtility.showLoader();

    try {
      const response =
        await this.sharedservice.getPatientregistration(patientId);
      this.patientData = response;
      console.log("Patient Data", this.patientData);
      this.item.motherCrNo = this.patientData.code;
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to fetch patient registration.",
      });
    } finally {
      SwalLoaderUtility.hideLoader();
    }
  }

  onCancel() {
    this.modalService.dismissAll();
  }

  resetupModal() {
    this.item = new OperationAddModel();
    /*this.submitted = false;
    this.IsEditMode = false;
    this.IsCancelMode = false;
    this.appointmentId = "";
    this.modelAssign();*/
  }

  OnChangeView(event: any) {
    /*this.view = event.view;
    this.viewDate = new Date(event.viewDate);
    var eventdate = new Date(event.viewDate);
    this.daysCount = event.daysCount;
    var year = eventdate.getFullYear(), month = eventdate.getMonth();
    var day = eventdate.getDate();
    var firstDay, lastDay;
    if(this.view == CalendarView.Month) {
      firstDay = new Date(year, month, 1);
      lastDay = new Date(year, month + 1, 0);
      console.log("Month - " + firstDay + " - " + lastDay);
    }
    else if(this.view == CalendarView.Day) {
      firstDay = new Date(eventdate);
      lastDay = new Date(eventdate);
      console.log("Day - " + new Date(eventdate));
    }
    else if(this.view == CalendarView.Week) {
      firstDay = new Date(year, month, day, 0, 0, 0);
      if (this.daysCount === 0)
        this.daysCount = 7;
      lastDay = new Date(eventdate.setDate(eventdate.getDate() + (this.daysCount - 1)));
      console.log("week -" + firstDay.toString() + " - " + lastDay.toString());
    }

    var facilityId = (this.OutPatientItem === undefined || this.OutPatientItem.hospital === undefined ? "" : this.OutPatientItem.hospital);
    var clinicId = (this.OutPatientItem === undefined || this.OutPatientItem.clinicId === undefined ? "" : this.OutPatientItem.clinicId);
    var doctorId = (this.OutPatientItem === undefined || this.OutPatientItem.primaryConsultant === undefined ? "" : this.OutPatientItem.primaryConsultant);
    var serviceId = (this.OutPatientItem === undefined || this.OutPatientItem.serviceId === undefined ? "" : this.OutPatientItem.serviceId);
    var departmentId = (this.OutPatientItem === undefined || this.OutPatientItem.departmentId === undefined ? "" : this.OutPatientItem.departmentId);
    if(!doctorId && doctorId != "") {
      this.calendarComponent.refreshView();
      this.calendarComponent.clearEvent();
      return;
    }
    this.appointmentDetailService.getAppointmentList(firstDay, lastDay, "", facilityId,
      clinicId, doctorId, serviceId, departmentId).then(
        (response: any) => {
          var list: AppointmentdetailModel[];
          list = response;
          if(list.length === 0) {
            this.calendarComponent.refreshView();
            this.calendarComponent.clearEvent();
            return;
          }

          var appointmentPatientList = list.filter((item, i, arr) => arr.findIndex((t) => t.patientId === item.patientId) === i);
          var patientids = appointmentPatientList.map(k => k.patientId);

          this.BindPatientMasterData(patientids, facilityId)
            .then(() => {
              this.calendarComponent.refreshView();
              this.calendarComponent.clearEvent();
              list.forEach(element => {
                const patientName = this.patientList.find(
                  (x) => x.id === element.patientId
                );
                const service = this.serviceList.find(
                  (x) => x.id === element.serviceId
                );
                const doctor = this.ConsultantData.find(
                  (x) => x.id === element.doctorId
                );

                var titleString = "";
                if(patientName) {
                  var patient_displayName = patientName.displayName;
                  var service_displayName = service ? service.displayName : "";
                  var doctor_displyaName = doctor ? doctor.name : "";
                  titleString = "" + patient_displayName + " - " + service_displayName + ", " + doctor_displyaName;
                }
                this.calendarComponent.addEvent(element.id, element.appointmentDate, element.startTime, element.endTime, titleString, element.appointmentStatus);
              });
              this.calendarComponent.refreshView();
            });
        });*/
  }

  public OnSelectionChangeData() {
    this.getRCdetails().then(() => {
      this.OnChangeView({
        view: this.view,
        viewDate: this.viewDate,
        daysCount: this.daysCount,
      });
    });
    //this.setDisplayNameHeader();
  }

  getRCdetails(): Promise<any> {
    return new Promise((resolve) => {
      this.filter.perPage = 50;
      var facilityId =
        this.formItem === undefined || this.formItem.hospital === undefined
          ? ""
          : this.formItem.hospital;
      var clinicId =
        this.formItem === undefined || this.formItem.clinicId === undefined
          ? ""
          : this.formItem.clinicId;
      var doctorId =
        this.formItem === undefined ||
        this.formItem.primaryConsultant === undefined
          ? ""
          : this.formItem.primaryConsultant;
      var serviceId =
        this.formItem === undefined || this.formItem.serviceId === undefined
          ? ""
          : this.formItem.serviceId;
      var departmentId =
        this.formItem === undefined || this.formItem.departmentId === undefined
          ? ""
          : this.formItem.departmentId;

      this.sharedservice
        .getResourceCalenderList(
          this.filter,
          "",
          "",
          facilityId,
          departmentId,
          doctorId,
        )
        .then((response: any) => {
          this.RCNonAvilableData = [];
          if (response.body.length > 0 && doctorId) {
            var RCdeatils = response.body[0];
            RCdeatils.startDate = moment(RCdeatils.fromDate).add(
              moment.duration(RCdeatils.rcAvailabilityDetails.fromTime),
            );
            RCdeatils.endDate = moment(RCdeatils.toDate).add(
              moment.duration(RCdeatils.rcAvailabilityDetails.toTime),
            );
            this.datepipe.transform(
              new Date(RCdeatils.toDate),
              this.commonMethod.datepipeFormat,
            );
            RCdeatils.startTime = RCdeatils.rcAvailabilityDetails.fromTime;
            RCdeatils.endTime = RCdeatils.rcAvailabilityDetails.toTime;
            /*For shrot data slottype is base on from time  */
            if (RCdeatils.rcAvailabilityDetails.rcAvailabilityTimings.length) {
              RCdeatils.rcAvailabilityDetails.rcAvailabilityTimings.forEach(
                (element) => {
                  element.slotTypes.sort((a, b) => {
                    var date = new Date();
                    var keyA = moment(date).add(moment.duration(a.fromTime));
                    var keyB = moment(date).add(moment.duration(b.fromTime));
                    // Compare the 2 dates
                    if (keyA < keyB) return -1;
                    if (keyA > keyB) return 1;
                    return 0;
                  });
                },
              );
            }
            if (RCdeatils.rcNonAvailabilityDetails.length > 0) {
              this.RCNonAvilableData = RCdeatils.rcNonAvailabilityDetails;
              RCdeatils.rcNonAvailabilityDetails.forEach((elementParent) => {
                if (elementParent.rcNonAvailabilityAvailTimings.length > 0) {
                  elementParent.rcNonAvailabilityAvailTimings.forEach(
                    (element) => {
                      element.slotTypes.sort((a, b) => {
                        var date = new Date();
                        var keyA = moment(date).add(
                          moment.duration(a.fromTime),
                        );
                        var keyB = moment(date).add(
                          moment.duration(b.fromTime),
                        );
                        // Compare the 2 dates
                        if (keyA < keyB) return -1;
                        if (keyA > keyB) return 1;
                        return 0;
                      });
                    },
                  );
                }
              });
            }
            if (
              RCdeatils?.rcAvailabilityDetails?.rcAvailabilityTimings?.length >
              0
            ) {
              var slot =
                RCdeatils.rcAvailabilityDetails.rcAvailabilityTimings.filter(
                  (f) => f.slotTypes.length > 0,
                )[0].slotTypes;
              if (slot?.length > 0) {
                this.diffTime = slot[0].maxSlot ? slot[0].maxSlot : 15;
              }
            }
            //this.calendarComponent.setRCData(RCdeatils);
          } else {
            //this.calendarComponent.setRCData("");
          }
          resolve(response.body);
        });
    });
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }

  CallBackGetSelectPatientId(event) {
    this.item.patientId = event;
  }

  OnEditAppointment(event) {}

  OnRescheduleAppointment(event) {}

  OnCancelAppointment(event) {}

  onSoapNotesAppointmentClick(event) {}

  onPatientOrder(event) {}

  onBillingClick(event) {}

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      if (!this.item.patientId) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.MsgForSelectPatient"),
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (!this.item.serviceId) {
        this.formValidationService.showFailerToast("Service is required field");
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (!this.item.operationDate) {
        this.formValidationService.showFailerToast(
          "Please select operation date",
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (!this.item.doctorId) {
        this.formValidationService.showFailerToast("Please select doctor");
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (!this.item.facilityId) {
        this.formValidationService.showFailerToast("Please select hospital");
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (!this.item.clinicId) {
        this.formValidationService.showFailerToast(
          "Please select clinic/location",
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (!this.item.operationStatus) {
        this.formValidationService.showFailerToast(
          "Please select operation status",
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (!this.item.operationStartTime) {
        this.formValidationService.showFailerToast(
          "Operation start time is required field",
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (!this.item.operationEndTime) {
        this.formValidationService.showFailerToast(
          "Operation end time is required field",
        );
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if (this.formGroup.invalid) {
        buttonElement.removeAttribute("disabled");
        (buttonElement as HTMLElement).removeAttribute("disabled");
        return;
      }

      this.validateTime();

      if (
        this.item.id &&
        this.item.id != "00000000-0000-0000-0000-000000000000"
      ) {
        this.operationservice.update(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg"),
            );
            buttonElement.removeAttribute("disabled");
            this.fromGroupModal();
            this.modal.dismissAll();
            this.resetupModal();
            this.refreshList.emit();
            this.childComponentRefresh.emit(true);
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      } else {
        this.operationservice.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg"),
            );
            buttonElement.removeAttribute("disabled");
            //(buttonElement as HTMLElement).removeAttribute('disabled');
            this.onBackClick();
            this.fromGroupModal();
            //this.OnChangeView({ view: this.view, viewDate: this.viewDate, daysCount: this.daysCount });
            this.modal.dismissAll();
            this.resetupModal();
            this.refreshList.emit();
            //if(this.callBackRequired) {
            this.childComponentRefresh.emit(true);
            //}
          },
          (rejected: RejectedResponse) => {
            buttonElement.removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.formGroup,
              rejected,
            );
          },
        );
      }
    } catch (error) {
      buttonElement.removeAttribute("disabled");
    }
  }

  fromGroupModal() {
    this.formGroup.markAsDirty();
    this.formGroup.markAsUntouched();
  }

  openSlotModal() {
    this.openSlots(this.slotDetailModalContent);
  }

  openSlots(modalContent) {
    console.log(this.item);

    this.formGroup.markAllAsTouched();
    if (this.formGroup.controls["operationDate"].invalid) {
      this.formValidationService.showFailerToast(
        "Please select operation date",
      );
      return;
    }

    if (!this.item.operationDate) {
      this.formValidationService.showFailerToast(
        "Please select operation date",
      );
      return;
    }

    if (!this.item.patientId) {
      this.formValidationService.showFailerToast("Please select patient");
      return;
    }

    if (!this.item.doctorId) {
      this.formValidationService.showFailerToast("Please select doctor");
      return;
    }

    if (!this.item.facilityId) {
      this.formValidationService.showFailerToast("Please select hospital");
      return;
    }

    if (!this.item.clinicId) {
      this.formValidationService.showFailerToast(
        "Please select clinic/location",
      );
      return;
    }

    // if(!this.item.departmentId) {
    //   this.formValidationService.showFailerToast("Please select department");
    //   return;
    // }

    let openModelFor;
    if (!this.item.operationStartTime && !this.item.operationEndTime) {
      openModelFor = "OperationStartTime";
    }
    if (this.item.operationStartTime && !this.item.operationEndTime) {
      openModelFor = "OperationEndTime";
    }
    if (this.item.operationStartTime && this.item.operationEndTime) {
      openModelFor = "";
    }

    if (this.item.operationStartTime && this.item.operationEndTime) {
      this.formValidationService.showFailerToast(
        "Already selected operation start and operation end time",
      );
      return;
    }

    let tenantId = this.commonMethod.getTokenValue("TenantId");
    if (!this.item.id) {
      this.item.id = "00000000-0000-0000-0000-000000000000";
    }

    this.sharedservice
      .getSlotDetail(
        moment(this.item.operationDate).format("YYYY-MM-DD"),
        this.item.id,
        this.item.doctorId,
        this.item.facilityId,
        this.item.clinicId,
        tenantId,
        this.item.patientId,
        openModelFor,
      )
      .then((res) => {
        console.log(res);
        console.log(moment().format("HH:mm"));
        if (
          moment(this.item.operationDate).format("YYYY-MM-DD") ==
          moment().format("YYYY-MM-DD")
        ) {
          let data = res.timeSlotDto.filter(
            (x) => x.slotimes > moment().format("HH:mm"),
          );
          if ((data && data.length == 0) || !data) {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "Appointmentdetail.SlotValidation",
              ),
            );
            return;
          } else {
            this.modalReference = this.modalService.open(modalContent, {
              size: "lg",
              windowClass: "centre-popup-custom",
              centered: true,
            });
          }
        } else {
          this.modalReference = this.modalService.open(modalContent, {
            size: "lg",
            windowClass: "centre-popup-custom",
            centered: true,
          });
        }
      })
      .catch(() => {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Appointmentdetail.SlotValidation"),
        );
        return;
      });
  }

  ClearTime() {
    this.item.operationStartTime = "";
    this.item.operationEndTime = "";
  }

  async onModalClose(data) {
    let tenantId = this.commonMethod.getTokenValue("TenantId");
    if (!this.item.operationStartTime && !this.item.operationEndTime) {
      this.item.operationStartTime = data;
      this.modalReference.close();
      this.openSlotModal();
      return;
    }

    if (!this.item.id) {
      this.item.id = "00000000-0000-0000-0000-000000000000";
    }

    if (this.item.operationStartTime && !this.item.operationEndTime) {
      var isvalid = await this.sharedservice.checkValidSlot(
        moment(this.item.operationDate).format("YYYY-MM-DD"),
        this.item.id,
        this.item.facilityId,
        this.item.doctorId,
        this.item.patientId,
        this.item.clinicId,
        tenantId,
        this.item.operationStartTime,
        data,
      );
      if (!isvalid) {
        this.formValidationService.showFailerToast(
          "Invalid operation endtime , because operation starttime and endtime inbetween slot exist",
        );
        return;
      } else {
        this.item.operationEndTime = data;
        this.validateTime();
        this.modalReference.close();
        return;
      }
    }

    if (this.item.operationStartTime && this.item.operationEndTime) {
      this.formValidationService.showFailerToast(
        "Already selected operation starttime and endtime",
      );
      this.modalReference.close();
      return;
    }

    // this.ChangeStartTime();
  }

  validateTime() {
    const start = this.item.operationStartTime;
    const end = this.item.operationEndTime;

    // Parse time strings assuming format HH:mm (e.g., "11:30")
    const [startHours, startMinutes] = start.split(":").map(Number);
    const [endHours, endMinutes] = end.split(":").map(Number);

    const startDate = new Date();
    startDate.setHours(startHours, startMinutes, 0, 0);

    const endDate = new Date();
    endDate.setHours(endHours, endMinutes, 0, 0);

    // Validate that end time is after start time
    if (endDate <= startDate) {
      this.formValidationService.showFailerToast(
        "Invalid time: End time must be after Start time",
      );
      this.item.operationEndTime = "";
      this.formGroup.controls["operationEndTime"].setValue("");
      return;
    }

    // If valid, set the value
    this.item.operationEndTime = end;
  }

  openModal(): void {
    console.log("Opening modal with data:", this.item); // Debugging to verify data passed

    // Open the modal
    this.modalReference = this.modalService.open(this.modalContent, {
      size: "lg",
      centered: true,
    });

    this.modalReference.result.then(
      () => {
        // On modal close
        console.log("Modal closed");
      },
      () => {
        // On modal dismiss
        console.log("Modal dismissed");
      },
    );
  }

  onBackClick() {
    this.modal.dismissAll();
    this.resetupModal();
  }
}
