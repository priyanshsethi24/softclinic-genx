import { id, th } from "date-fns/locale";
import { DatePipe } from "@angular/common";
import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  PreviewService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  DwbLandingScreenModel,
  ReportItem,
} from "../../models/dwb-landing-screen-model";
import { AllergenService } from "../../services/allergen-service";
import { DwbLandingScreenService } from "../../services/dwb-landing-screen-service";
import { PatientConsultationSoapNotesService } from "../../services/patient-consultation-soap-notes-service";
import { DoctorInfoComponent } from "../doctor-info/doctor-info.component";
import { SharedService } from "../../services/shared.service";
import { AppointmentCalendarComponent } from "../appointment/appointment-calendar/appointment-calendar.component";
import { AppointmentListComponent } from "../appointment/appointment-list/appointment-list.component";
import moment from "moment";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { AdmissionListComponent } from "ipdservice-app";
import { NursingActivitiesComponent } from "./nursing-activities/nursing-activities.component";

@Component({
  selector: "cpoe-nursing-work-bench",
  templateUrl: "./nursing-work-bench.component.html",
  styleUrls: ["./nursing-work-bench.component.scss"],
})
export class NursingWorkBenchComponent implements OnInit {
  @ViewChild("DoctorInfoComponent", { static: false })
  public DoctorInfoComponent: DoctorInfoComponent;
  @ViewChild("doctorComponent", { static: true })
  public doctorComponent: MatSelectComponent;
  @ViewChild("hospitallist", { static: true })
  public hospitallistComponent: MatSelectComponent;
  @ViewChild("clinclist", { static: true })
  public clinclistComponent: MatSelectComponent;
  @ViewChild("departmentlist", { static: true })
  public departmentlistComponent: MatSelectComponent;
  @ViewChild("NursingActivites", { static: true })
  public NursingActivitiesComponent: NursingActivitiesComponent;
  @ViewChild("appointmentCalendar", { static: false })
  appointmentCalendar: AppointmentCalendarComponent;
  @ViewChild("appointmentList", { static: false })
  appointmentList: AppointmentListComponent;
  @ViewChild("admissionList", { static: false })
  admissionList: AdmissionListComponent;

  item: DwbLandingScreenModel = new DwbLandingScreenModel();
  reportItem: ReportItem = new ReportItem();

  datasource = new MatTableDataSource<DwbLandingScreenModel>([]);
  doctorDataComponent: any = [];
  text: string = "Appointment";
  admissionStatus: string = "All";
  ModuleName: string = "NursingDashboard";

  submitted = false;

  billtitle: string;
  cliniDisplayData: any;
  employeeId: string;
  doctorName: string;
  did: string;
  inPatientAdmission: string;
  soapnoteLable: string;

  doctorData: CommonDropdownModel[] = [];
  allergiesDataList: CommonDropdownModel[] = [];
  facilityData: any = [];

  fromDate: any;
  doctorId: any = "";
  patientId: any;
  departmentId: any;
  facilityId: any;
  clinicId: any;
  toDate: any;
  doctorItem: any;
  totalappointmanetcount: any;
  checkSattlementsPermission: boolean = false;

  userPreferencesFacilityId: any;
  userPreferencesDepartmentId: any;
  userPreferencesClinicId: any;
  userPreferencesDoctorId: any;

  DoctorDashboardAdmissionChanges: boolean;
  hideAdmission: boolean = true;
  hideSoapnote: boolean = false;
  isSummury: boolean = false;
  isAppointment: boolean = false;

  constructor(
    public sharedservice: SharedService,
    public modalService: NgbModal,
    private router: Router,
    public datepipe: DatePipe,
    public translationService: ResourceTranslationService,
    private commonMethod: CommonMethod,
    public allergenService: AllergenService,
    public patientConsultationSoapNotesService: PatientConsultationSoapNotesService,
    public previewService: PreviewService,
    private formValidationService: FormValidationService,
    public common: CommonMethod
  ) {
    this.isAppointment = true;
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
      this.searchAppointment(this.item);
    }
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'c') {
      event.preventDefault();
      event.stopPropagation();
      this.clear();
    }
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      event.stopPropagation();
      setTimeout(() => {
        const inputs = document.querySelectorAll('psa-patientinfo-search input');
        const searchInput = Array.from(inputs).find(input =>
          input.getAttribute('formControlName') === 'MotherCrNo' ||
          input.getAttribute('type') === 'search'
        ) as HTMLInputElement;
        if (searchInput) {
          const currentValue = searchInput.value;
          searchInput.value = '';
          searchInput.focus();
          if (currentValue) {
            searchInput.value = currentValue;
            searchInput.select();
          }
        }
      }, 100);
    }
  }

  formGroup = new FormGroup({
    Hospital: new FormControl(null),
    Department: new FormControl(null),
    Clinic: new FormControl(null),
    Doctor: new FormControl(null),
    //PatientName: new FormControl(null),
    FromDate: new FormControl(null),
    ToDate: new FormControl(null),
  });

  async ngOnInit(): Promise<void> {
    this.item.fromDate = new Date();
    this.item.toDate = new Date();
    this.billtitle = this.translationService.translate("calendarview.BILLING");
    this.inPatientAdmission = this.translationService.translate(
      "AdmissionList.MyAdmission"
    );
    this.soapnoteLable = this.translationService.translate(
      "NursingWorkBench.OutPatient"
    );

    this.employeeId = this.commonMethod.getTokenValue("employeeId");
    this.item.userid = this.commonMethod.getTokenValue("UserId");

    await this.sharedservice
      .getClinicList("locationTypeId eq 'CLINIC' ", "")
      .then((response: any) => {
        this.cliniDisplayData = response.value;
      });

    await this.sharedservice.getFacilityList("", "").then((response: any) => {
      this.hospitallistComponent.setDataSource(response.value);
    });

    if (this.item.userid) {
      await this.sharedservice
        .getuserpreferences(this.item.userid)
        .then(async (response) => {
          if (response) {
            this.userPreferencesFacilityId = response.facilityId;
            this.userPreferencesDepartmentId = response.departmentId;
            this.userPreferencesClinicId = response.clinicId;
            this.userPreferencesDoctorId = response.doctorId;
            this.item.facilityId = response.facilityId;
            this.formGroup.controls["Hospital"].setValue(this.item.facilityId, {
              emitEvent: false,
            });

            if (this.item.facilityId) {
              await this.getDepartment(this.item.facilityId);
            }
            // if(this.item.departmentId) {
            //   this.getClinic(this.item.departmentId);
            //   console.log("displayClinic2");
            // }
            // if(response.doctorId) {
            //   this.item.doctorId = response.doctorId;
            //   this.selectChangeDoctor(this.item.doctorId);
            // }
          }
        });
    }
    // this.item.doctorId = this.userPreferencesDoctorId;
    // await this.searchAppointment(this.item);
    // this.appointmentList.ProcessDataMapping(new Filter());

    // this.appointmentList.selectedFacilityId = this.userPreferencesFacilityId;
    // this.appointmentList.selectedDepartmentId = this.userPreferencesDepartmentId;
    // this.appointmentList.selectedClinicId = this.userPreferencesClinicId;
    // this.appointmentList.selectedDoctorId = this.userPreferencesDoctorId;
    // this.appointmentList.ProcessDataMapping(new Filter());
  }

  async selectChangeHospital(id) {
    this.item.facilityId = id;
    if (id === null || id === undefined) {
      this.doctorData = null;
      this.clinclistComponent.setDataSource([]);
      this.departmentlistComponent.setDataSource([]);
      this.item.facilityId = "";
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.formGroup.controls["Hospital"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    } else {
      this.item.departmentId = "";
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.doctorData = null;
      this.departmentlistComponent.setDataSource([]);
      this.clinclistComponent.setDataSource([]);
      this.formGroup.controls["Hospital"].setValue(id, { emitEvent: false });
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
      await this.getDepartment(id);
    }
  }

  async selectChangeDepartment(id) {
    this.item.departmentId = id;
    if (id === null || id === undefined) {
      this.doctorData = null;
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.item.departmentId = "";
      this.clinclistComponent.setDataSource([]);
      this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    } else {
      this.item.clinicId = "";
      this.item.doctorId = "";
      this.doctorData = null;
      this.clinclistComponent.setDataSource([]);
      this.formGroup.controls["Department"].setValue(id, { emitEvent: false });
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
      await this.getClinic(id);
    }
  }

  async selectChangeclinic(id) {
    if (id) {
      this.item.clinicId = id;
      this.formGroup.controls["Clinic"].setValue(id, { emitEvent: false });
      await this.sharedservice
        .getClinicId("clinicId eq(" + id + " )", "*")
        .then(async (response: any) => {
          const clinicRec = response.value.find((x) => x.clinicId);
          if (clinicRec?.clinicId) {
            this.item.clinicId = clinicRec.clinicId;
            this.formGroup.controls["Clinic"].setValue(this.item.clinicId, {
              emitEvent: false,
            });
            await this.CommonPromiseAll(clinicRec.clinicId);
          }
        });
    } else {
      this.doctorData = null;
      this.item.doctorId = "";
      this.item.clinicId = "";
      this.formGroup.controls["Doctor"].setValue("");
      this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.item.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
  }

  selectChangeDoctor(id) {
    this.item.doctorId = id;
    this.formGroup.controls["Doctor"].setValue(this.item.doctorId);
  }

  async getDepartment(facilityId) {
    await this.sharedservice
      .getDepartmentList(
        "facilityId eq " + facilityId,
        "id,name,displayName,facilityId"
      )
      .then(async (response: any) => {
        this.departmentlistComponent.setDataSource(response.value);
        if (response.value.length > 0) {
          if (this.item.userid && this.userPreferencesDepartmentId) {
            const preferredDept = response.value.find(
              (dept) => dept.id === this.userPreferencesDepartmentId
            );
            if (preferredDept) {
              this.item.departmentId = this.userPreferencesDepartmentId;
            } else {
              this.item.departmentId = response.value[0].id;
            }
          } else {
            this.item.departmentId = response.value[0].id;
          }
          this.formGroup.controls["Department"].setValue(this.item.departmentId, {
            emitEvent: false,
          });
          await this.getClinic(this.item.departmentId);
        } else {
          this.doctorData = null;
          this.departmentlistComponent.setDataSource([]);
          this.clinclistComponent.setDataSource([]);
          this.item.departmentId = "";
          this.item.clinicId = "";
          this.item.doctorId = "";
          this.formGroup.controls["Department"].setValue(null, { emitEvent: false });
          this.formGroup.controls["Clinic"].setValue(null, { emitEvent: false });
        }
      });
  }

  async getClinic(departmentId) {
    await this.commonMethod
      .getClinic(departmentId)
      .then(async (response: any) => {
        response.value = await response.value.filter(
          (thing, i, arr) =>
            arr.findIndex(
              (t) =>
                t.clinicId === thing.clinicId &&
                t.departmentId == thing.departmentId &&
                t.name
            ) === i
        );
        await response.value.forEach((element) => {
          if (
            element.clinicId != "00000000-0000-0000-0000-000000000000" &&
            this.cliniDisplayData.length > 0
          ) {
            var data = this.cliniDisplayData.find(
              (x) => x.id == element.clinicId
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
        this.clinclistComponent.setDataSource(response.value);
        if (response.value.length > 0) {
          if (this.item.userid && this.userPreferencesClinicId) {
            const preferredClinic = response.value.find(
              (clinic) => (clinic.clinicId === this.userPreferencesClinicId || clinic.id === this.userPreferencesClinicId)
            );
            if (preferredClinic) {
              this.item.clinicId = preferredClinic?.clinicId;
            } else {
              this.item.clinicId = response.value[0].clinicId;
            }
          } else {
            this.item.clinicId = response.value[0].clinicId;
          }
        }

        if (this.item.clinicId) {
          // await this.getDoctor(this.item.clinicId);
          await this.selectChangeclinic(this.item.clinicId);
          // await this.CommonPromiseAll(response.value[0].clinicId).then(() => {
          //   if (this.doctorData && this.doctorData.length > 0) {
          //     // Check user preferences first, then default to first doctor
          //     if (this.userPreferencesDoctorId) {
          //       const preferredDoctor = this.doctorData.find(
          //         (doctor) => doctor.id === this.userPreferencesDoctorId
          //       );
          //       if (preferredDoctor) {
          //         this.item.doctorId = this.userPreferencesDoctorId;
          //       } else {
          //         this.item.doctorId = this.doctorData[0].id;
          //       }
          //     } else {
          //       this.item.doctorId = this.doctorData[0].id;
          //     }
          //   }
          // });
        }
      });
  }

  getDoctor(clinicId): Promise<void> {
    return new Promise(async (resolve) => {
      await this.sharedservice
        .getDoctoreList(clinicId)
        .then((response: any) => {
          this.doctorData = response;
          this.doctorComponent.setDataSource(response);
          if (response.value.length > 0) {
            if (this.item.userid && this.userPreferencesDoctorId) {
              const preferredDoctor = response.value.find(
                (doctor) => doctor.id === this.userPreferencesDoctorId
              );
              if (preferredDoctor) {
                this.item.doctorId = this.userPreferencesDoctorId;
              } else {
                this.item.doctorId = response.value[0].id;
              }
            } else {
              this.item.doctorId = response.value[0].id;
            }
          }
          if (response.value.length == 0) {
            this.doctorData = null;
            this.doctorComponent.setDataSource([]);
            this.item.doctorId = "";
          }
          resolve(response);
        });
    });
  }

  CommonPromiseAll(clinicId): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getDoctoreList(clinicId),
        this.sharedservice.geConsultingDoctorList(),
      ]).then((response: any) => {
        if (response) {
          current.doctorData = response[0].filter((instanceB) =>
            response[1].some((instanceA) => instanceB.id === instanceA.id)
          );

          // Add "All" option at the beginning
          var alldata = { id: "", name: "All", displayName: "All" };
          current.doctorData.unshift(alldata);

          // Set doctor based on user preferences
          if (current.doctorData && current.doctorData.length > 0) {
            if (current.userPreferencesDoctorId) {
              const preferredDoctor = current.doctorData.find(
                (doctor) => doctor.id === current.userPreferencesDoctorId
              );
              console.log('=============================>>>', current.userPreferencesDoctorId, current.doctorData, preferredDoctor)
              if (preferredDoctor) {
                current.item.doctorId = current.userPreferencesDoctorId;
                console.log('=============================>>>', current.item.doctorId)
              } else {
                current.item.doctorId = current.doctorData[0].id;
              }
            } else {
              current.item.doctorId = current.doctorData[0].id;
            }
            // current.formGroup.controls["Doctor"].setValue(
            //   current.item.doctorId
            // );
          }
        }
        resolve();
      });
    });
  }

  clearSelection() {
    this.item.patientId = "";
  }
  async searchAppointment(event) {
    this.submitted = true;
    this.IsValidDate(this.item.fromDate, "FromDate");
    this.IsValidDate(this.item.toDate, "ToDate");
    if (this.formGroup.invalid) {
      return;
    }
    this.facilityId = event.facilityId;
    this.departmentId = event.departmentId;
    this.clinicId = event.clinicId;
    this.patientId = event.patientId;
    if (event.doctorId) {
      this.doctorId = event.doctorId;
    }
    this.toDate = event.toDate;
    this.fromDate = event.fromDate;
    if (this.appointmentList) {
      this.appointmentList.selectedFacilityId = this.item.facilityId;
      this.appointmentList.selectedDepartmentId = this.item.departmentId;
      this.appointmentList.selectedClinicId = this.item.clinicId;
      this.appointmentList.selectedPatientId = this.item.patientId;
      this.appointmentList.selectedDoctorId = this.item.doctorId;
      this.appointmentList.todate = this.toDate.toString();
      this.appointmentList.fromdate = this.fromDate.toString();
      this.appointmentList.todate = moment(this.item.toDate).format(
        "ddd MMM DD YYYY"
      );
      this.appointmentList.fromdate = moment(event.fromDate).format(
        "ddd MMM DD YYYY"
      );
      this.appointmentList.searchData = false;
      //  this.appointmentList.ChildComponentRefresh();

      this.appointmentList.tableComponent.refresh();
    }

    if (this.admissionList) {
      this.admissionList.fid = event.facilityId;
      this.admissionList.selectedNameId = event.patientId;
      //this.admissionList.selectedDoctorId = event.doctorId;
      this.admissionList.todt = event.toDate.toString();
      this.admissionList.frmdt = event.fromDate.toString();
      this.admissionList.todt = moment(this.item.toDate).format(
        "ddd MMM DD YYYY"
      );
      this.admissionList.frmdt = moment(event.fromDate).format(
        "ddd MMM DD YYYY"
      );
      this.DoctorDashboardAdmissionChanges =
        !this.DoctorDashboardAdmissionChanges;
    }

    // this.tableComponent.refresh();
    // this.tableUnsignComponent.refresh();
  }

  onCancel() {
    this.modalService.dismissAll();
  }

  focusOutFunction(event, fcName) {
    if (event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }

  IsValidDate(inputDate, fcName) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (dateobj.isValid() === false) {
          this.formGroup.controls[fcName].setErrors({ incorrect: true });
        } else {
          this.formGroup.controls[fcName].setErrors(null);
        }
      } else {
        this.formGroup.controls[fcName].setErrors({ required: true });
      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ incorrect: true });
    }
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

  clearAll() {
    this.item = new DwbLandingScreenModel();
    this.item.fromDate = new Date();
    this.item.toDate = new Date();
    this.item.doctorId = this.doctorData[0].id;
    if (this.doctorComponent)
      this.employeeId = this.commonMethod.getTokenValue("employeeId");
    if (
      this.employeeId != "00000000-0000-0000-0000-000000000000" &&
      this.employeeId
    ) {
      this.item.primaryConsultant = this.employeeId;
      this.item.doctorId = this.employeeId;
    }
  }

  close() {
    this.backToList();
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  OnSelectClick(event) {
    if (event == "1") {
      this.hideAdmission = true;
      this.hideSoapnote = false;
    } else if (event == "2") {
      this.hideSoapnote = true;
      this.hideAdmission = false;
      this.appointmentCalendar.setAppointmentDate(
        new Date(),
        "consultationdashboard",
        this.item.patientId,
        this.item.doctorId
      );
      this.appointmentCalendar.setServiceData(this.item.facilityId, "add");
    }
  }

  appointmentcount(event) {
    this.totalappointmanetcount = event;
    this.soapnoteLable =
      this.translationService.translate("NursingWorkBench.OutPatient") +
      " (" +
      this.totalappointmanetcount +
      ")";
    this.NursingActivitiesComponent.staticdata[0].name =
      this.translationService.translate("NursingWorkBench.OutPatient") +
      " (" +
      this.totalappointmanetcount +
      ")";
  }

  public admissionactionColumns: TableActionColumn[] = [
    {
      icon: "",
      title: "Start Consultation",
      click: (row: any) => {
        this.redirectToAdmissionSOAPNotes(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
        if (row.status == "InActive") {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "payment",
    //   title: "calendarview.BILLING",
    //   click: (row: any) => {
    //     //// this.redirectToBilling(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  redirectToAdmissionSOAPNotes(row: any) {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "AP" || x.Name == "CPOE"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonMethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
    if (
      this.checkSattlementsPermission == true
    ) {
      this.sharedservice
        .getVisitData("refId eq " + row.id, "*")
        .then((res: any) => {
          if (res.value.length > 0) {
            var NursingWorkBench: string = "NursingWorkBench";
            this.isSummury = false;
            this.router.navigate([
              "/cpoe/patient-soap-notes",
              row.id,
              row.patientId,
              row.crNumber,
              res.value[0].code,
              this.isSummury,
              row.doctorId,
              "INPATIENT",
              NursingWorkBench,
            ]);
          }
        });
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
  }
}

