import {
  ChangeDetectorRef,
  Component,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { Router } from "@angular/router";
import { DatePipe } from "@angular/common";
import { NgbModalRef, NgbModal } from "@ng-bootstrap/ng-bootstrap";
import {
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableColumn,
  TableActionColumn,
  MatSelectComponent,
  FormValidationService,
  Filter,
} from "pck-general-components";
import {
  DirectAdmission,
  SearchModel,
} from "../../models/directadmission-model";
import { DirectAdmissionService } from "../../services/directadmission-service";
import moment from "moment";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { BedmasterService } from "../../services/bedmaster-service";
import { DischargeDetailModel } from "../../models/discharge-model";
import { NgxPrinterService } from "ngx-printer";
import { SharedService } from "../../services/SharedService";
import {
  PatientInfo,
  PatientinfoSearchComponent,
  PatregiModel,
} from "patient-service-app";
import jwt_decode from "jwt-decode";
import { JwtHelperService } from "@auth0/angular-jwt";
import { AfterViewInit } from "@angular/core";
import { ThermalPrintPreviewComponent } from "./thermal-printer/thermal-print-preview.component";
import { RejectedResponse } from "pck-api";
import { PrintPreviewComponent } from '../print-preview/print-preview.component';

@Component({
  selector: "ipd-admission-list",
  templateUrl: "./admission-list.component.html",
  styleUrls: ["./admission-list.component.scss"],
})
export class AdmissionListComponent
  implements OnInit, OnChanges, AfterViewInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input()
  tableListName: string = "Admission-list";

  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("hospital") public hospitalComponent: MatSelectComponent;
  @ViewChild("Ward") public wardDataComponent: MatSelectComponent;
  @ViewChild("Doctor") public doctorDataComponent: MatSelectComponent;
  @ViewChild("admissionStatus")
  public admissionStatusComponent: MatSelectComponent;
  @ViewChild("barcodeModalContent", { static: true })
  barcodeModalContent: TemplateRef<any>;
  @ViewChild("patientInfoComponent")
  public patientInfoComponent: PatientinfoSearchComponent;

  @Input() DoctorId: string;
  facData: any;
  cityData: any;
  @Input() isFilter: boolean = true;
  @Input() admissionStatus: string = "ADMITTED";
  @Input() dischargePatient: string = "";
  @Input() DoctorDashboardAdmissionChanges;
  @Input() dwblanding: boolean;
  @Input() isDisable: boolean = true;
  patientData: any[] = [];
  wardData: any;
  gemderData: CommonDropdownModel[] = [];
  roomData: CommonDropdownModel[] = [];
  doctorData: any;
  // facilityData: CommonDropdownModel[] = [];
  bedData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];
  item: DirectAdmission;
  //item: DirectAdmission = new DirectAdmission();
  // FacilityData: any = [];
  employeePrefix: CommonDropdownModel[] = [];
  modalReference: NgbModalRef;
  itemSearch: SearchModel = new SearchModel();
  selectedCodeId: string;
  facilityId: any;
  selectedNameId: string;
  selectedDoctorId: string = "";
  admissionstatusdata: CommonDropdownModel[] = [];
  public frmdt: string;
  public todt: string;
  public fid: string;
  public wid: string;
  public cid: string;
  facilityḌata: any;
  pateintIds: any = [];
  formGroup = new FormGroup({
    facilityId: new FormControl(null),
    consultantId: new FormControl(null),
    wardId: new FormControl(null),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
    admissionStatus: new FormControl(null),
  });
  VisiteEntryLabalName: any;
  tpa: any;
  tpaData: any;
  selectedTpa: any;
  admissionData: any;
  checkSattlementsPermission: boolean = false;
  billData: any;
  admissionTypeData: any;
  countrydata: any;
  reportConfigData: any;
  orgData: any;
  speciality: any;
  relationdata: any;
  admissionstatusFilterdata: CommonDropdownModel[] = [];
  IsDischargeFilter: boolean = false;
  patientInfo: PatientInfo = new PatientInfo();
  text: string = "IPD Dashboard";
  admType: any;
  bedId: any;
  // userId: any;
  billadjustmentData: any;
  IsBillCompleted: boolean = false;
  purchaseOrderService: any;
  fileNameOfPdf: any;
  pdfSrc: any;
  is64string: any;
  isRunningBillingComplete: boolean;
  userId: string;
  patientType: string = "IPD";
  printRights: boolean = false;
  private isApiInProgress: boolean = false;
  IPDBillPrint: string;
  runningBillPrint: string;
  constructor(
    private router: Router,
    public commonmethod: CommonMethod,
    public sharedservice: SharedService,
    public datepipe: DatePipe,
    private directAdmissionService: DirectAdmissionService,
    private bedmasterService: BedmasterService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private printerService: NgxPrinterService,
    public jwtHelperService: JwtHelperService,
    private modalService: NgbModal,
    private cdr: ChangeDetectorRef
  ) { }

  @HostListener('document:keydown.alt.shift.s', ['$event'])
  onAltShiftS(event: KeyboardEvent) {
    event.preventDefault();
    this.searchAdmission(this.itemSearch);
  }

  @HostListener('document:keydown.alt.shift.c', ['$event'])
  onAltShiftC(event: KeyboardEvent) {
    event.preventDefault();
    this.clearAll();
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  onAltShiftA(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }

  @HostListener('document:keydown.alt.shift.f', ['$event'])
  onAltShiftF(event: KeyboardEvent) {
    event.preventDefault();
    setTimeout(() => {
      const searchInput = document.querySelector('psa-patientinfo-search input[type="search"]') as HTMLInputElement ||
                         document.querySelector('psa-patientinfo-search input[type="text"]') as HTMLInputElement ||
                         document.querySelector('psa-patientinfo-search input') as HTMLInputElement;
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

  @HostListener('document:keydown.enter', ['$event'])
  onEnter(event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    if (target.closest('mat-card')) {
      event.preventDefault();
      this.searchAdmission(this.itemSearch);
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscape(event: KeyboardEvent) {
    event.preventDefault();
    this.clearAll();
  }

  async ngOnInit(): Promise<void> {
    // Translate action column titles
    this.translateActionColumns();

    SwalLoaderUtility.showLoader();

    this.userId = this.commonmethod.getTokenValue("UserId");

    // Load user preferences first
    let userPreferences: any = null;
    if (this.userId) {
      try {
        userPreferences = await this.sharedservice.getuserpreferences(
          this.userId
        );
      } catch (error) {
        console.error("Error loading user preferences:", error);
      }
    }

    // Load facility data and set selected value
    try {
      const facilityResponse = await this.sharedservice.fetchFacilityOdata(
        "",
        ""
      );
      if (this.hospitalComponent) {
        this.hospitalComponent.setDataSource(facilityResponse.value);
        if (userPreferences?.facilityId) {
          this.hospitalComponent.selected = userPreferences.facilityId;
          this.itemSearch.facilityId = userPreferences.facilityId;
          this.formGroup.controls["facilityId"].setValue(userPreferences.facilityId, {
            emitEvent: false,
          });
        }
      }
    } catch (error) {
      console.error("Error loading facility data:", error);
    }

    // Load doctor data and set selected value
    try {
      const doctorResponse = await this.sharedservice.geConsultingDoctorList();
      this.doctorData = doctorResponse.sort((a, b) =>
        a.displayName.localeCompare(b.displayName)
      );

      // Add 'All' option at the beginning
      const alldata = { id: "", name: "All", displayName: "All" };
      this.doctorData = [alldata, ...this.doctorData];

      // Set 'All' as default selected
      this.itemSearch.consultantId = "";
      this.formGroup.patchValue({ consultantId: "" });

      // Set default doctor from user preferences
      // if (userPreferences?.doctorId) {
      //   this.itemSearch.consultantId = userPreferences.doctorId;
      //   // Update form control value
      //   this.formGroup.patchValue({ consultantId: userPreferences.doctorId });
      // }
    } catch (error) {
      console.error("Error loading doctor data:", error);
    }

    // Load admission status data
    try {
      const admissionStatusResponse =
        await this.directAdmissionService.fetch_Enum("AdmissionStatus");
      this.admissionstatusdata = admissionStatusResponse;
    } catch (error) {
      console.error("Error loading admission status:", error);
    }

    if (this.dwblanding == true) {
      this.admissionStatus = "ALL";
    }

    // Load admission status filter
    try {
      const filterResponse = await this.directAdmissionService.fetch_Enum(
        "AdmissionStatusFilter"
      );
      if (this.admissionStatusComponent) {
        this.admissionStatusComponent.setDataSource(filterResponse);
        this.admissionStatusComponent.selected = filterResponse.find(
          (x) => x.id == "ADMITTED"
        )?.id;
        this.itemSearch.admissionstatus =
          this.admissionStatusComponent.selected;
        if (this.itemSearch.admissionstatus != null) {
          this.formGroup.controls["admissionStatus"].setValue(
            this.itemSearch.admissionstatus,
            { emitEvent: false },
          );
        }
      }
      this.admissionstatusFilterdata = filterResponse;
    } catch (error) {
      console.error("Error loading admission status filter:", error);
    }

    // Initialize data source after all data is loaded
    this.prepareDataSource();

    // Initial load is triggered by prepareDataSource bind + first refresh below
    if (this.tableComponent) {
      this.tableComponent.refresh();
    }

    if (this.userId) {
      const response = await this.sharedservice.getSystemSetting(this.userId);

      if (response) {
        this.facilityId = response.facilityId;
        this.getreportDataByFacility()
      }
    }

    SwalLoaderUtility.hideLoader();
  }

  private translateActionColumns(): void {
    this.actionColumns.forEach(column => {
      if (column.title) {
        column.title = this.translationService.translate(column.title);
      }
    });
  }

  ngAfterViewInit(): void {
    // Re-apply user preferences after ViewChild components are initialized
    setTimeout(() => {
      this.applyUserPreferences();
    }, 100);
  }


  getreportDataByFacility() {
    this.sharedservice.getreportDataByFacility(this.facilityId).then(response => {
      response.forEach((item: any) => {
        if (item.reportName === "Runing Detail Billing") {
          if (item.peperSettingApplicable)
            this.runningBillPrint = item.defaultPrint;
        }
        if (item.reportName === "IPDBilling")
          if (item.peperSettingApplicable)
            this.IPDBillPrint = item.defaultPrint;
      });
      if (!this.runningBillPrint || !this.IPDBillPrint) {
        this.getApplicationConfigurationList();
      }
    });
  }

  getApplicationConfigurationList() {
    this.sharedservice.getApplicationConfigurationList("facilityId eq " + this.facilityId, "*").then(res => {
      if (!this.runningBillPrint)
        this.runningBillPrint = res[0]?.DefaultPrint;
      if (!this.IPDBillPrint)
        this.IPDBillPrint = res[0]?.DefaultPrint;
    });
  }

  private async applyUserPreferences(): Promise<void> {
    if (!this.userId) return;

    try {
      const userPreferences = await this.sharedservice.getuserpreferences(
        this.userId
      );

      // Set facility dropdown value
      if (userPreferences?.facilityId && this.hospitalComponent) {
        this.hospitalComponent.selected = userPreferences.facilityId;
        this.itemSearch.facilityId = userPreferences.facilityId;
        this.formGroup.controls["facilityId"].setValue(userPreferences.facilityId, {
          emitEvent: false,
        });
      }
    } catch (error) {
      console.error("Error applying user preferences:", error);
    }
    // Do NOT call tableComponent.refresh() here — ngOnInit already triggers the first load
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes.DoctorDashboardAdmissionChanges) {
      var filter = new Filter();
      filter.page = 1;
      if (this.tableComponent.totalCount != 0)
        filter.perPage = this.tableComponent.totalCount;
      this.tableComponent.bind(
        (filter) =>
          new Promise((resolve, reject) => {
            this.ProcessDataMapping(filter).then((response: any) => {
              resolve(response);
            });
          })
      );
      this.tableComponent.refresh();
    }
  }

  private prepareDataSource() {
    if (this.tableComponent) {
      // if (this.frmdt == null || this.frmdt == undefined || this.frmdt == "") {
      //   this.frmdt = new Date().toString();
      // }
      // if (this.todt == null || this.todt == undefined || this.todt == "") {
      //   this.todt = new Date().toString();
      // }
      this.tableComponent.bind(
        (filter) =>
          new Promise((resolve, reject) => {
            this.ProcessDataMapping(filter).then((response: any) => {
              resolve(response);
            });
          })
      );
    }
  }

  public ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isApiInProgress) {
        reject("API already in progress");
        return;
      }
      this.isApiInProgress = true;
      SwalLoaderUtility.showLoader();

      const selectedId = this.selectedCodeId;

      filter.orderBy = filter.orderBy.trim();
      if (filter.orderBy == "code" && filter.direction == "asc") {
        filter.direction = "asc";
      } else {
        /*if(filter.orderBy == 'admissionDate') {
        } else {
          filter.orderBy = "code";
          filter.direction = 'desc';
        // }*/
        // filter.orderBy = "admissionDate";
        // filter.direction = 'desc';
      }

      // Use user preference values or current selections
      const facilityId = this.itemSearch.facilityId || this.fid || "";
      // When consultantId is empty string (All option), pass empty string to API
      const consultantId =
        this.itemSearch.consultantId === ""
          ? ""
          : this.itemSearch.consultantId || this.DoctorId || this.cid || "";
      let admissionStatusValue;

      // Check if this is the discharge patient list (dischargePatient input is set)
      if (this.dischargePatient === "PHYSICALDISCHARGE") {
        // Always use PHYSICALDISCHARGE for discharge patient list
        admissionStatusValue = "PHYSICALDISCHARGE";
      } else if (this.itemSearch.admissionstatus === "PHYSICALDISCHARGE") {
        // User manually selected PHYSICALDISCHARGE from dropdown
        admissionStatusValue = "PHYSICALDISCHARGE";
      } else {
        // For regular admission list, use normal priority
        admissionStatusValue = this.itemSearch.admissionstatus || this.admissionStatus || "ADMITTED";

        if (this.admissionStatus == "All") {
          admissionStatusValue = this.itemSearch.admissionstatus || "ADMITTED";
        }
      }

      if (admissionStatusValue == undefined) {
        admissionStatusValue = "ADMITTED";
      }

      const wardId = this.itemSearch.wardId || this.wid || "";

      this.selectedDoctorId = consultantId;

      this.directAdmissionService
        .getDirectAdmission(
          filter,
          selectedId,
          consultantId,
          this.selectedNameId,
          admissionStatusValue,
          facilityId,
          wardId,
          "",
          this.admType,
          this.bedId,
          this.selectedTpa,
          this.frmdt,
          this.todt
        )
        .then((response: any) => {
          // if(this.dwblanding === true) {
          //   response.body = response.body.filter(
          //     (x) => x.admissionStatus === "ADMITTED"
          //   );
          // } else {
          //   response.body = response.body;
          // }
          this.pateintIds = response.body.map((x) => x.patientId);
          this.BindMasterData(this.pateintIds)
            .then(() => {
              response.body.sort(
                (a, b) =>
                  new Date(b.admissionDate).getTime() -
                  new Date(a.admissionDate).getTime()
              );
              response.body.forEach((element: any) => {
                if (
                  element.admissionEligibility &&
                  element.admissionEligibility.length > 0
                ) {
                  const tpaMatch = this.tpaData.body.find(
                    (x) => x.id === element.admissionEligibility[0].tpiId
                  );

                  if (tpaMatch) {
                    element.tpaName = tpaMatch.name;
                  }
                }

                const doctorName = this.doctorData.find(
                  (x) => x.id === element.admittingConsultantId
                );
                if (doctorName) {
                  element.admittingConsultantName = doctorName.name;
                }

                const patientinfo = this.patientData.find(
                  (x) => x.id === element.patientId
                );
                if (patientinfo) {
                  //element.patientName = patientinfo.displayName;
                  element.crNumber = patientinfo.code;

                  const empprefix = this.employeePrefix.find(
                    (x) => x.id === patientinfo.patregi.patientprefixId
                  );

                  if (empprefix) {
                    element.prefixnName = empprefix.displayName;
                    element.patientName =
                      empprefix.displayName +
                      " " +
                      patientinfo.patregi.displayName;
                  }
                  // var dobDate = this.commonmethod.CalculateAgeGender(patientinfo.dob, patientinfo.gender);
                  // element.ageGenderCombine = dobDate;
                  const gandar = this.ganderdata.find(
                    (y) => y.id === patientinfo.patregi.gender
                  );
                  if (gandar) {
                    element.gender = this.commonmethod.CalculateAgeGender(
                      patientinfo.patregi.dob,
                      gandar.displayName
                    );
                  }
                }
                element.dateAdmission = this.datepipe.transform(
                  new Date(Date.parse(element.admissionDate)),
                  this.commonmethod.dateTimepipeFormat
                );

                element.admissionStatusCode = element.admissionStatus;
                const admissiondata = this.admissionstatusdata.find(
                  (x) => x.id === element.admissionStatusCode
                );
                if (admissiondata) {
                  element.admissionStatus = admissiondata.displayName;
                }

                const wardinfo = this.wardData.find(
                  (x) => x.id === element.wardId
                );
                if (wardinfo) {
                  element.wardName = wardinfo.displayName;
                }

                const roomInfo = this.roomData.find(
                  (x) => x.id === element.roomId
                );
                element.roomName = "";
                if (roomInfo && roomInfo.displayName) {
                  element.roomName = roomInfo.displayName;
                }

                const bedinfo = this.bedData.find(
                  (x) => x.id === element.bedId
                );
                element.bedName = "";
                if (bedinfo) {
                  element.bedName = bedinfo.displayName;
                }

                element.combineName =
                  element.wardName + " - " + element.bedName;
                //element.combineName = element.wardName + ' - ' + element.roomName

                if (element.dischargeDate == "0001-01-01T00:00:00") {
                  element.displaydischargeDate = "";
                } else {
                  element.displaydischargeDate = this.datepipe.transform(
                    new Date(Date.parse(element.dischargeDate)),
                    this.commonmethod.dateTimepipeFormat
                  );
                }

                const admissionType = this.admissionTypeData.find(
                  (x) => x.id == element.admissionType
                );
                if (admissionType) {
                  element.admissionTypeName = admissionType.displayName;
                }

                const billAdjustment = this.billadjustmentData.find(
                  (x) =>
                    String(x.appointmentId).toLowerCase() ===
                    String(element.id).toLowerCase()
                );
                element.hasBillAdjustmentServices = false;
                if (billAdjustment) {
                  element.adjustmentStatus = billAdjustment.adjustmentStatus;
                }

                // if(element.expectedLengthOfDays) {
                //   var addDate = this.datepipe.transform(element.admissionDate, 'dd-MM-yyyy');
                //   element.edod = moment(addDate, "DD-MM-YYYY").add(element.expectedLengthOfDays, 'days').format('DD/MM/YYYY');
                // } else {
                //   element.edod = '';
                // }
              });
              return this.hydrateBillAdjustmentServiceFlagsForRows(
                response.body
              );
            })
            .then(() => {
              // New array reference so MatTable/action menu re-evaluates [disabled] after row flags are hydrated.
              response.body = response.body.slice();
              this.cdr.markForCheck();
              this.cdr.detectChanges();
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              resolve(response);
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              reject(reason);
            });
        })
        .catch((reason) => {
          SwalLoaderUtility.hideLoader();
          this.isApiInProgress = false;
          reject(reason);
        });
    });
  }

  /*private prepareDataSource1() {
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        const selectedId = this.selectedCodeId;

        filter.orderBy = filter.orderBy.trim();
        if(filter.orderBy == 'code' && filter.direction == 'asc') {
          filter.direction = 'asc';
        } else {
          
          filter.orderBy = "admissionDate";
          filter.direction = 'desc';
        }
        this.selectedDoctorId = this.DoctorId;

        this.directAdmissionService
          .getDirectAdmission(filter, selectedId, this.selectedDoctorId, this.admissionStatus, this.fid, this.wid, this.cid, this.frmdt, this.todt)
          .then((response: any) => {
            var pateintIds = response.body.map(x => x.patientId);
            this.BindMasterData(pateintIds)
              .then(() => {
                response.body.forEach((element: DirectAdmission) => {
                  const doctorName = this.doctorData.find(
                    (x) => x.id === element.admittingConsultantId
                  );
                  if(doctorName) {
                    element.admittingConsultantName = doctorName.name;
                  }
                  const patientinfo = this.patientData.find(
                    (x) => x.id === element.patientId
                  );
                  if(patientinfo) {
                    //element.patientName = patientinfo.displayName;
                    const empprefix = this.employeePrefix.find(
                      (x) => x.id === patientinfo.patientprefixId
                    );
                    if(empprefix) {
                      element.prefixnName = empprefix.displayName;
                      element.patientName = empprefix.displayName + " " + patientinfo.displayName;
                    }
                    // var dobDate = this.commonmethod.CalculateAgeGender(patientinfo.dob, patientinfo.gender);
                    // element.ageGenderCombine = dobDate;
                    const gandar = this.ganderdata.find(
                      (y) => y.id === patientinfo.gender
                    );
                    if(gandar) {
                      element.gender = this.commonmethod.CalculateAgeGender(patientinfo.dob, gandar.displayName);
                    }
                  }
                  element.dateAdmission = this.datepipe.transform(new Date(Date.parse(element.admissionDate)), this.commonmethod.dateTimepipeFormat);
                  const wardinfo = this.wardData.find(
                    (x) => x.id === element.wardId
                  );
                  if(wardinfo) {
                    element.wardName = wardinfo.displayName;
                  }
                  const roomInfo = this.roomData.find(
                    (x) => x.id === element.roomId
                  );
                  element.roomName = '';
                  if(roomInfo && roomInfo.displayName) {
                    element.roomName = roomInfo.displayName;
                  }
                  const bedinfo = this.bedData.find(
                    (x) => x.id === element.bedId
                  );
                  element.bedName = '';
                  if(bedinfo) {
                    element.bedName = bedinfo.displayName;
                  }
                  element.combineName = element.wardName + ' - ' + element.bedName;
                  //element.combineName = element.wardName + ' - ' + element.roomName
                  if(element.dischargeDate == '0001-01-01T00:00:00') {
                    element.dischargeDate = '';
                  }
                  if(element.expectedLengthOfDays) {
                    var addDate = this.datepipe.transform(element.admissionDate, 'dd-MM-yyyy');
                    element.edod = moment(addDate, "DD-MM-YYYY").add(element.expectedLengthOfDays, 'days').format('DD/MM/YYYY');
                  } else {
                    element.edod = '';
                  }
                });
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
  }*/
  private BindMasterData(pateintIds: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      const filter = new Filter();
      filter.page = 1;
      filter.perPage = 200;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.fetchFacilityOdata(
          "",
          "id,name,displayName,locationId",
          true,
          "facilityAddress"
        ),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.getLocationListExpan(
          "locationtypeId  eq 'WARD'",
          "id,name,displayName",
          false,
          "locationHierarchy"
        ),
        this.sharedservice.getLocationList("locationtypeId  eq 'ROOM'", ""),
        this.sharedservice.getPatientListDistinct1(pateintIds),
        this.bedmasterService.fetchOdata("", ""),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
        this.sharedservice.fetctOdataPatientPrefix("", ""),
        this.sharedservice.getAdmissionType("", ""),
        this.sharedservice.getStatetViseCityList("", ""),
        this.sharedservice.getCountryList("", ""),
        this.sharedservice.getorganizations("", ""),
        this.sharedservice.fetctOdataspecialityData("", ""),
        this.sharedservice.getRelationship("", ""),
        this.sharedservice.getBillAdjustmentList(
          "patientId in(" + pateintIds + ")",
          "*"
        ),
        this.sharedservice.getTpiMasters(filter, ""),
      ]).then(function (response: any) {
        current.facilityḌata = response[0].value;
        // Preserve 'All' option when reloading doctor data
        const doctorResponse = response[1].sort((a, b) =>
          a.displayName.localeCompare(b.displayName)
        );
        const alldata = { id: "", name: "All", displayName: "All" };
        current.doctorData = [alldata, ...doctorResponse];
        current.wardData = response[2].value;
        current.roomData = response[3].value;
        current.patientData = response[4];
        current.bedData = response[5].value;
        current.ganderdata = response[6];
        current.employeePrefix = response[7].value;
        current.admissionTypeData = response[8].value;
        current.cityData = response[9].value;
        current.countrydata = response[10].value;
        current.orgData = response[11].value;
        current.speciality = response[12].value;
        current.relationdata = response[13].value;
        current.billadjustmentData = response[14].value;
        current.tpaData = response[15];
        resolve();
      });
    });
  }
  @Input() actionColumns: TableActionColumn[] = [
    // {
    //   icon: "",
    //   title: "AdmissionList.ViewAdmissionDetails",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    {
      icon: "edit",
      title: "AdmissionList.EditAdmissionDetails",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "payment",
    //   title: "AdmissionList.DirectBilling",
    //   click: (row: any) => {
    //     this.redirectToBilling(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    {
      icon: "payment",
      title: "BillAdjustment.BillAdjustment",
      click: (row: any) => {
        this.redirectBillAdjustment(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        // if(row.adjustmentStatus == "ADJUSTMENT_COMPLETED") {
        //   return false;
        // } else {
        return true;
        // }
      },
    },
    {
      icon: "payment",
      title: "IpdBilling.IpdBilling",
      click: (row: any) => {
        this.redirectIpdBillingDetails(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.adjustmentStatus != "ADJUSTMENT_COMPLETED") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "payment",
      //title: "Invoice",
      title: "Payment.patientDeposit",
      click: (row: any) => {
        this.redirectToDeposit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "Refund" || row.status == "Cancelled") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "payment",
      title: "Payment.patientRefund",
      click: (row: any) => {
        this.redirectToRefund(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status == "Refund" || row.status == "Cancelled") {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "medication",
      title: "FilterSearchDetails.DischargeSummary",
      click: (row: any) => {
        this.redirectToDischargeSummury(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "medication",
      title: "calendarview.Discharge",
      click: (row: any) => {
        this.redirectTodischarge(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "cancel",
      title: "AdmissionList.CancelAdmission",
      click: (row: any) => {
        this.onCancelAdmission(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        const code = (row.admissionStatusCode || "")
          .toString()
          .toUpperCase();
        if (code !== "ADMITTED") {
          return false;
        }
        if (row.hasBillAdjustmentServices === true) {
          return false;
        }
        return true;
      },
    },
    {
      icon: "medication",
      title: "AdmissionList.ReAdmit",
      click: (row: any) => {
        // row.admissionStatus = "ADMITTED";
        this.redirectTostatusChange(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        const code = (row.admissionStatusCode || "")
          .toString()
          .toUpperCase();
        return code !== "ADMITTED";
      },
    },
    {
      icon: "print",
      title: "Common.Admission From Print",
      click: async (row: any) => {
        await this.BindMasterData(this.pateintIds).then(() => {
          const data = row.dateAdmission.split(" ");
          row.admDate = data[0];
          row.admTime = data[1] + " " + data[2];
          if (row.gender) {
            const agegender = row.gender.split("/");
            row.age = agegender[0];
            row.genders = agegender[1];
          }

          if (row.dischargeDate) {
            const discharge = row.dischargeDate.split(" ");
            row.discDate = discharge[0];
            row.discTime = discharge[1] + " " + discharge[2];
          }

          this.sharedservice
            .getPatientregistration(row.patientId)
            .then((res: any) => {
              row.mobileno = res.patientContactDetail.mobileNo;
              row.landHomePhoneNo = res.patientContactDetail.landHomePhoneNo;
              row.landOfficePhoneNo =
                res.patientContactDetail.landOfficePhoneNo;
              row.emailId = res.patientContactDetail.emailId;
              row.pincode = res.patientContactDetail.pincode;
              const identificationtypes =
                res.patientPersonalIdentificationDetails.find((x) => x.id);
              row.dob = this.datepipe.transform(
                new Date(Date.parse(res.patregi.dob)),
                this.commonmethod.datepipeFormat
              );
              var houseNumber = "";
              var street = "";
              var location = "";

              if (res.patientContactDetail.houseNumber != null) {
                houseNumber = res.patientContactDetail.houseNumber;
              }

              if (res.patientContactDetail.street != null) {
                street = res.patientContactDetail.street;
              }

              if (res.patientContactDetail.location != null) {
                location = res.patientContactDetail.location;
              }

              var patientaddress = "";

              if (houseNumber.trim() !== "") {
                patientaddress += houseNumber;
              }

              if (street.trim() !== "") {
                if (patientaddress !== "") {
                  patientaddress += ", ";
                }
                patientaddress += street;
              }

              if (location.trim() !== "") {
                if (patientaddress !== "") {
                  patientaddress += ", ";
                }
                patientaddress += location;
              }

              row.address = patientaddress;

              //  patientaddress = houseNumber + "," + street + "" + location;

              const country = this.countrydata.find(
                (x) => x.id === res.patientContactDetail.countryId
              );
              if (country) {
                row.countryName = country.displayName;
              }
              const nationality = this.countrydata.find(
                (x) => x.id === res.patientPersonalInfo.nationalityId
              );
              if (nationality) {
                row.nationality = nationality.displayName;
              }
              if (
                res.patientPersonalInfo.occupationId != null &&
                res.patientPersonalInfo.occupationId !=
                "00000000-0000-0000-0000-000000000000"
              ) {
                this.sharedservice
                  .getOccupationMaster(res.patientPersonalInfo.occupationId)
                  .then((response) => {
                    row.occupation = response.name;
                  });
              }
              if (
                res.patientPersonalInfo.occupationId != null &&
                res.patientPersonalInfo.occupationId !=
                "00000000-0000-0000-0000-000000000000"
              ) {
                this.sharedservice
                  .getReligions(res.patientPersonalInfo.religionId)
                  .then((response) => {
                    row.religion = response.name;
                  });
              }
              const cities = this.cityData.find(
                (x) => x.id === res.patientContactDetail.cityId
              );
              if (cities) {
                row.city = cities.displayName;
              }
              row.organisationName = "Self";
              if (
                row.organisationId != "00000000-0000-0000-0000-000000000000"
              ) {
                const orgname = this.orgData.find(
                  (x) => x.id == row.organisationId
                );
                if (orgname) {
                  row.organisationName = orgname.displayName;
                }
              }
              this.sharedservice.getmaritalstatus().then((response) => {
                const marit = response.find(
                  (x) => x.id === res.patientPersonalInfo.maritalStatusId
                );
                if (marit) {
                  row.maritalStatus = marit.name;
                }
              });
              if (identificationtypes) {
                this.sharedservice
                  .getIdentificationTypes(
                    identificationtypes.identificationTypeId
                  )
                  .then((response) => {
                    if (response.name == "Passport") {
                      row.identification = identificationtypes.identificationNo;
                    }
                  });
              }
            });
          this.sharedservice
            .getEmployeeList("", "", true, "employeeProfessionalDetail")
            .then((res) => {
              var docterlist = res.value;
              const attendingdr = docterlist.find((x) => x.id == row.doctorId);
              if (attendingdr) {
                row.attendingdocname = attendingdr.displayName;
              }
              const admittingingdr = docterlist.find(
                (x) => x.id == row.admittingConsultantId
              );
              const attendingspecialityList = this.speciality.find(
                (x) =>
                  x.id === attendingdr.employeeProfessionalDetail.specialityId
              );
              if (attendingspecialityList) {
                row.attendingdrspeciality = attendingspecialityList.displayName;
              }
              const admittingdrspeciality = this.speciality.find(
                (x) =>
                  x.id ===
                  admittingingdr.employeeProfessionalDetail.specialityId
              );
              if (admittingdrspeciality) {
                row.admittingdrspeciality = admittingdrspeciality.displayName;
              }
            });
          this.sharedservice.getBedclass(row.bedClassId).then((bedData) => {
            row.bed = bedData.name;
            const facilities = this.facilityḌata.find(
              (x) => x.id === bedData.facilityId
            );
            if (facilities) {
              row.facility = facilities.name;
            }
          });
          this.directAdmissionService
            .getDirectAdmissionById(row.id)
            .then((res: any) => {
              const kname = res.accompaninedDetail.find((x) => x.id);
              if (kname) {
                row.PersonName = kname.personName;
                row.Address = kname.address;
                row.HomePhone = kname.homePhone;
                row.OfficePhone = kname.officePhone;
                row.MobilePhone = kname.mobilePhone;

                const relationlist = this.relationdata.find(
                  (x) => x.id === kname.relationship
                );
                if (relationlist) {
                  row.relationshipname = relationlist.displayName;
                }
              }

              const fac = this.facilityḌata.find(
                (x) => x.id === row.facilityId
              );
              if (fac) {
                row.facility2 = fac.displayName;
                row.address1 = fac.facilityAddress.addressLine1;
                row.address2 = fac.facilityAddress.addressLine2;
                const cities = this.cityData.find(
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
            });
        });
        this.AdmissionModalpopup(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "",
    //   title: "AdmissionList.PrepareCostEstimation",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    // {
    //   icon: "",
    //   title: "AdmissionList.PrintCostEstimation",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    // {
    //   icon: "",
    //   title: "AdmissionList.PrintAdmissionForm",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // },
    // {
    //   icon: "",
    //   title: "AdmissionList.PrintAdmissionLabel",
    //   click: (row: any) => {

    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return false;
    //   },
    // }
    /*{
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteItem(row.id);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return false;
      },
    }*/

    // {
    //   icon: "print",
    //   title: "Common.Billing Print",
    //   click: (row: any) => {
    //     this.redirectToPrint(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   }
    // },
    // {
    //   icon: "print",
    //   title: "Common.Running Bill Transaction",
    //   click: (row: any) => {
    //     this.redirectToPrintBillling(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   }
    // }

    {
      icon: "print",
      title: "Common.Billing Print",
      click: (row: any) => {
        // this.redirectToPrint(row);
        this.openIPDFinalBillPrintPreviewModal(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "Common.Running Bill Transaction",
      click: (row: any) => {
        // this.redirectToPrintBillling(row);
        this.openPrintPreviewModal(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "print",
      title: "Common.IPDPrintSticker",
      click: (row: any) => {
        this.printSticker(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  printSticker(row: any) {
    this.sharedservice.getPatientSticker(row.id).then((response) => {
      this.fileNameOfPdf = "PatientSticker-" + response.uhid;
      this.pdfSrc = "data:text/html;base64," + response.base64String;
    });
  }

  /** True when Bill Adjustment has at least one non-cancelled service line (lab, radiology, etc.). */
  private rowHasActiveBillAdjustmentServices(billAdjustment: any): boolean {
    const list = billAdjustment?.servicesList;
    if (!Array.isArray(list) || list.length === 0) {
      return false;
    }
    return list.some((s: any) => {
      if (!s) {
        return false;
      }
      const cancelled = s.cancel === true || s.Cancel === true;
      return !cancelled;
    });
  }

  /**
   * Bill Adjustment UI rows come from PreInvoice; BillAdjustment.servicesList is often empty.
   * Block cancel if either has active (non-cancelled) lines.
   */
  private hydrateBillAdjustmentServiceFlagsForRows(rows: any[]): Promise<void> {
    if (!rows || rows.length === 0) {
      return Promise.resolve();
    }
    return Promise.all(
      rows.map((row) => {
        const patientId = row.patientId ?? row.PatientId;
        const appointmentId = row.id ?? row.Id;
        if (patientId == null || patientId === "" || appointmentId == null || appointmentId === "") {
          row.hasBillAdjustmentServices = false;
          return Promise.resolve();
        }
        const pid = String(patientId);
        const aid = String(appointmentId);
        return Promise.all([
          this.sharedservice
            .getBillAdjustmentByPatientAndAppointment(pid, aid)
            .catch(() => null),
          this.sharedservice
            .getPreInvoiceByPatientIdAppointmentId(pid, aid, "")
            .catch(() => null),
        ]).then(([billAdj, preInv]) => {
          const preList = this.normalizePreInvoiceResponse(preInv);
          const fromBill = billAdj
            ? this.rowHasActiveBillAdjustmentServices(billAdj)
            : false;
          const fromPre = this.rowHasActivePreInvoiceLines(preList);
          row.hasBillAdjustmentServices = fromBill || fromPre;
        });
      })
    ).then(() => undefined);
  }

  private normalizePreInvoiceResponse(res: any): any[] {
    if (res == null) {
      return [];
    }
    if (Array.isArray(res)) {
      return res;
    }
    return [res];
  }

  private rowHasActivePreInvoiceLines(lines: any[]): boolean {
    if (!lines.length) {
      return false;
    }
    return lines.some((p: any) => {
      if (!p) {
        return false;
      }
      const cancelled =
        p.cancellation === true ||
        p.Cancellation === true ||
        String(p.billStatus || "").toUpperCase() === "CANCELLED";
      return !cancelled;
    });
  }

  private getVisitData(row): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.checkPermission(); // Renamed to follow camelCase convention
      this.sharedservice
        .getVisitData("refId eq " + row.id, "*")
        .then((res: any) => {
          if (res.value.length > 0) {
            row.visitType = res.value[0].visitType;
            row.visitNumber = res.value[0].code;
            return this.sharedservice.invoicemastersfetchOdata(
              "appointmentId eq " + row.id,
              "appointmentId,id"
            );
          } else {
            reject("No visit data found");
          }
        })
        .then((billresponse: any) => {
          this.billData = billresponse.value;
          resolve(); // Resolve after all operations are done
        })
        .catch((error) => {
          reject(error); // Forward any errors
        });
    });
  }
  // private getvisitData(row): Promise<void> {
  //   this.checkPermission();
  //   return this.sharedservice.getVisitData("refId eq " + row.id, "*").then((res: any) => {
  //     row.visitType = res.value[0].visitType;
  //     row.visitNumber = res.value[0].code;
  //     if(res.value.length > 0) {
  //       this.sharedservice.invoicemastersfetchOdata("appointmentId eq " + row.id, "appointmentId,id").then((billresponse: any) => {
  //         this.billData = billresponse.value;

  //       });
  //     }
  //   });
  // }

  // getBillAdjustmentData(appointmentId: string, patientId: string) {
  //   this.sharedservice.getbyPatientIdAppointmentIdForAdjustment(appointmentId, patientId).then((res) => {
  //     this.billadjustmentData = res;
  //   })
  // }

  checkPermission() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "Billing & Sattlements" ||
          x.Name == "Billing Setup" ||
          x.Name == "Billing Reports" ||
          x.Name == "Billing Dashboard" ||
          x.Name == "CB"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
  }

  redirectBillAdjustment(row) {
    this.checkPermission();
    this.getVisitData(row).then(() => {
      if (this.billData.length > 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("BillingMain.BillGenerated")
        );
      } else {
        // var emloyeeId = this.commonmethod.getTokenValue("employeeId");
        if (
          // emloyeeId == "" ||
          // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
          // emloyeeId == row.doctorId ||
          this.checkSattlementsPermission == true
        ) {
          this.router.navigate([
            "accounts/billAdjustment",
            row.id,
            row.patientId,
            row.crNumber,
            row.visitNumber,
            row.visitType,
            row.facilityId,
          ]);
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.BillNotAllowed")
          );
          return;
        }
      }
    });
  }

  redirectIpdBillingDetails(row) {
    this.checkPermission();
    this.getVisitData(row).then(() => {
      if (this.billData.length > 0) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("BillingMain.BillGenerated")
        );
      } else {
        // var emloyeeId = this.commonmethod.getTokenValue("employeeId");
        if (
          // emloyeeId == "" ||
          // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
          // emloyeeId == row.doctorId ||
          this.checkSattlementsPermission == true
        ) {
          this.router.navigate([
            "accounts/ipd-billing",
            row.id,
            row.patientId,
            row.crNumber,
            row.visitNumber,
            row.visitType,
            row.doctorId,
            row.facilityId,
          ]);
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Common.BillNotAllowed")
          );
          return;
        }
      }
    });
  }

  redirectToDeposit(row) {
    this.getVisitData(row).then(() => {
      var emloyeeId = this.commonmethod.getTokenValue("employeeId");
      if (
        emloyeeId == "" ||
        emloyeeId == "00000000-0000-0000-0000-000000000000" ||
        emloyeeId == row.doctorId ||
        this.checkSattlementsPermission == true
      ) {
        this.router.navigate([
          "accounts/deposit",
          row.id,
          row.patientId,
          row.crNumber,
          row.visitNumber,
          row.visitType,
        ]);
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.BillNotAllowed")
        );
        return;
      }
    });
  }

  redirectToRefund(row) {
    this.getVisitData(row).then(() => {
      var emloyeeId = this.commonmethod.getTokenValue("employeeId");
      if (
        emloyeeId == "" ||
        emloyeeId == "00000000-0000-0000-0000-000000000000" ||
        emloyeeId == row.doctorId ||
        this.checkSattlementsPermission == true
      ) {
        this.router.navigate([
          "accounts/refund",
          row.id,
          row.patientId,
          row.crNumber,
          row.visitNumber,
          row.visitType,
        ]);
      } else {
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.BillNotAllowed")
        );
        return;
      }
    });
  }

  redirectToDischargeSummury(row) {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "AP" || x.Name == "CPOE"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
    if (this.checkSattlementsPermission == true) {
      this.getVisitData(row).then(() => {
        // var emloyeeId = this.commonmethod.getTokenValue("employeeId");
        // if(//   emloyeeId == "" ||
        //   emloyeeId == "00000000-0000-0000-0000-000000000000" ||
        //   emloyeeId == row.doctorId
        // ) {
        var isSummury = false;
        var value = "dischargeSummary";
        this.router.navigate(
          [
            "/cpoe/patient-soap-notes",
            row.id,
            row.patientId,
            row.crNumber,
            row.visitNumber,
            isSummury,
            row.doctorId,
            "INPATIENT",
            value,
          ],
          { queryParams: { medicationOrders: "medicationOrders" } }
        );
      });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }

    return;
  }

  redirectTodischarge(row) {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "BH" ||
          x.Name == "Discharge" ||
          x.Name == "Patient Discharge"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
    if (this.checkSattlementsPermission == true) {
      this.router.navigate(["ipdservice/discharge/edit/" + row.id]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
  }

  redirectTostatusChange(row) {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "BH" ||
          x.Name == "Discharge" ||
          x.Name == "Patient Discharge"
      );
      if (getfilterPermistion) {
        var count = parseInt(getfilterPermistion.permission);
        if (this.commonmethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
    if (this.checkSattlementsPermission == true) {
      Swal.fire({
        title: 'Confirm Re-Admission',
        text: 'Are you sure you want to re-admit this patient?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes',
        cancelButtonText: 'No'
      }).then((result) => {
        if (result.isConfirmed) {
          this.directAdmissionService.updateAdmissionStatus(row).then(
            (res) => {
              this.formValidationService.showSuccessToast(
                this.translationService.translate(
                  "AdmissionList.AdmissionStatusChanged"
                )
              );
              this.tableComponent.refresh();
            },
            (rejected: RejectedResponse) => {
              this.formValidationService.showFailerToast(rejected.message);
            }
          );
        }
      });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
  }

  onCancelAdmission(row) {
    if (row.hasBillAdjustmentServices === true) {
      this.formValidationService.showFailerToast(
        "Cannot cancel admission while bill adjustment has active services (lab, radiology, etc.)."
      );
      return;
    }
    Swal.fire({
      title: 'Cancel Admission',
      text: 'Are you sure you want to cancel this admission?',
      input: 'textarea',
      inputPlaceholder: 'Enter cancellation reason (mandatory)',
      icon: 'warning',
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return 'Cancellation reason is mandatory';
        }
      },
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, Cancel',
      cancelButtonText: 'No',
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      const payload = {
        ...row,
        admissionStatus: "CANCELLED",
        cancellationReason: result.value?.trim(),
      };

      this.directAdmissionService.updateAdmissionStatus(payload).then(
        () => {
          this.formValidationService.showSuccessToast("Admission cancelled successfully");
          this.tableComponent.refresh();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.showFailerToast(rejected.message);
        }
      );
    });
  }

  // CallBackPatientInfo(event) {
  //   // this.item.patientId = this.patregiModel.id;
  // }

  // CallBackGetCrNo(event: any) {
  //   this.patregiModel.gender = this.patregiModel?.gender?.toUpperCase();
  //   //this.item.patientId = this.patregiModel.patientId;
  //   this.formGroup.updateValueAndValidity();
  //   this.patregiModel.dob = moment(this.patregiModel.dob, 'DD/MM/YYYY').format('YYYY-MM-DD');
  //   var dobDate = this.commonmethod.CalculateAge(this.patregiModel.dob);
  //   // if(dobDate) {
  //   //   this.item.ageYear = dobDate[0];
  //   // }
  // }

  // CallBackGetPatientId(event) {
  //   this.item.patientId = event
  //   // this.showaddPatient = false;
  //   // if(this.patientType == "IPD" && this.item.patientId) {
  //   //   this.getIpdFacilityData(this.item.patientId)
  //   //   this.ipdFacilityShow = true
  //   // }
  // }

  // getPateintClick(event: any) {
  //   this.item.crNumber = event
  // }
  CallBackPatientInfo(event) {
    //this.patientId = event.patientId;
  }

  clearSelection(args) {
    // this.patientInfo.patientId = '';
    if (args === "clearCard") {
      this.patientInfo = new PatientInfo();
      this.patientInfoComponent.visitNumberData = [];
    }
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;

    if (event.columnName === "admissionStatus") {
      if (selectedColumn) {
        this.admissionStatus = selectedColumn.id;
      } else {
        if (this.dwblanding == true) {
          this.admissionStatus = "ALL";
          this.dwblanding = false;
        } else {
          this.admissionStatus = this.itemSearch.admissionstatus;
        }
      }
    }
    if (event.columnName === "admissionTypeName") {
      if (selectedColumn) this.admType = selectedColumn.id;
      else this.admType = "";
    }
    if (event.columnName === "bedName") {
      if (selectedColumn) this.bedId = selectedColumn.id;
      else this.bedId = "";
    }

    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }

    if (event.columnName === "tpaName") {
      if (selectedColumn) this.selectedTpa = selectedColumn.id;
      else this.selectedTpa = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.router.navigate(["ipdservice/directadmission/create"]);
    //this.item = new BedSpecificationModel();
    //this.Modalpopup();
  }

  redirectToEdit(row) {
    this.router.navigate(["ipdservice/directadmission/edit", row.id]);
  }

  deleteItem(id: string) {
    /*this.BedSpecificationService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });*/
  }

  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.modalContent,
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

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
    this.patientInfo.facilityId = event;
    this.formGroup.controls["facilityId"].setValue(event, { emitEvent: false });
    var facility = this.facilityḌata.find((x) => x.id == event);
    if (facility) {
      this.getWord(facility.locationId);
    }
  }

  getWord(id: any) {
    var WardData = this.wardData
      ? this.wardData.filter((x) => x.locationHierarchy.locationChildId == id)
      : [];
    this.wardDataComponent.setDataSource(WardData);
  }

  selecAdmittingDoctor(id) {
    this.itemSearch.consultantId = id;
    this.formGroup.controls["consultantId"].setValue(id);
  }

  selectCondition(event) {
    this.itemSearch.wardId = event;
    this.formGroup.controls["wardId"].setValue(event, { emitEvent: false });
  }

  selectAdmissionstatus(event) {
    this.itemSearch.admissionstatus = event;
    this.formGroup.controls["admissionStatus"].setValue(event, { emitEvent: false });
    if (event == "PHYSICALDISCHARGE") {
      this.IsDischargeFilter = true;
      this.formGroup.get("fromDate").setValidators(Validators.required);
      this.formGroup.get("toDate").setValidators(Validators.required);
      this.formGroup.get("fromDate").updateValueAndValidity();
      this.formGroup.get("toDate").updateValueAndValidity();
    } else {
      this.formGroup.get("fromDate").clearValidators();
      this.formGroup.get("toDate").clearValidators();
      this.IsDischargeFilter = false;
    }
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.itemSearch.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.itemSearch.toDate = datevalue;
    }
  }

  searchAdmission(event) {
    this.fid = event.facilityId;
    this.wid = event.wardId;
    this.cid = event.consultantId;
    this.todt = event.toDate;
    this.frmdt = event.fromDate;
    this.selectedNameId = this.patientInfo.patientId;
    this.admissionStatus = event.admissionstatus;
    if (this.admissionStatus == "PHYSICALDISCHARGE") {
      if (this.frmdt != undefined && this.todt != undefined) {
        this.tableComponent.refresh();
      }
    } else {
      this.tableComponent.refresh();
    }
  }

  // public ngAfterViewInit() {
  //   setTimeout(() => {
  //     this.print();
  //   }, 2000);
  // }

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

  // clear() {
  //   var clearText = this.translationService.translate("Common.AreYouSureYouWantToClear");
  //   Swal.fire({
  //     title: 'Warning',
  //     text: clearText,
  //     icon: 'question',
  //     cancelButtonText: "<label>Cancel</label>",
  //     showCancelButton: true,
  //     confirmButtonColor: '#d33',
  //     cancelButtonColor: '#3085d6',
  //     confirmButtonText: "Ok",
  //   }).then((result) => {
  //     if(result.value) {
  //       this.clearAll();
  //     }
  //   });
  // }

  clearAll() {

    // ✅ store old values
    const wardId = this.itemSearch.wardId;
    const facilityId = this.itemSearch.facilityId;

    this.itemSearch = new SearchModel();
    // this.itemSearch.wardId = "";
    this.itemSearch.wardId = wardId;
    this.itemSearch.facilityId = facilityId;
    var emptydata = [];
    this.wardDataComponent.setDataSource(emptydata);
    this.fid = "";
    this.wid = "";
    this.cid = "";
    this.todt = "";
    this.frmdt = "";
    this.selectedNameId = "";
    this.tableComponent.refresh();
    this.clearSelection("clearCard");
  }

  redirectToBilling(row) {
    this.checkPermission();
    this.sharedservice
      .getVisitData("refId eq " + row.id, "*")
      .then((res: any) => {
        if (res.value.length > 0) {
          this.sharedservice
            .invoicemastersfetchOdata(
              "appointmentId eq " + row.id,
              "appointmentId,id"
            )
            .then((billresponse: any) => {
              if (billresponse.value.length > 0) {
                this.formValidationService.showFailerToast(
                  this.translationService.translate("BillingMain.BillGenerated")
                );
              } else {
                if (this.checkSattlementsPermission == true) {
                  this.sharedservice
                    .getPatientregistration(res.value[0].patientId)
                    .then((patientResponse: any) => {
                      var organisationId = "";
                      if (
                        patientResponse?.patientInsuranceDetail
                          ?.organizationName
                      )
                        organisationId =
                          patientResponse.patientInsuranceDetail
                            .organizationName;

                      this.router.navigate([
                        "/accounts/invoice-ipd/create",
                        res.value[0].id,
                        res.value[0].patientId,
                        row.crNumber,
                        res.value[0].code,
                        res.value[0].visitType,
                        row.bedClassId,
                        organisationId,
                      ]);
                    });
                } else {
                  this.formValidationService.showFailerToast(
                    this.translationService.translate("Common.BillNotAllowed")
                  );
                  return;
                }
              }
            });
        }
      });
  }

  onMenuClick(event) {
    this.sharedservice
      .getVisitData("refId eq " + event.element.id, "*")
      .then((response: any) => {
        this.VisiteEntryLabalName = response.value[0];
        if (this.VisiteEntryLabalName && this.dwblanding == true) {
          if (
            this.VisiteEntryLabalName.visitStatus == "CONSULTATIONINPROGRESS"
          ) {
            this.actionColumns[0].title = this.translationService.translate(
              "calendarview.ContinueMedicalRecords"
            ); //"Continue Consultation";
            // this.actionColumns[2].title = this.translationService.translate("calendarview.Discharge");
          } else if (
            this.VisiteEntryLabalName.visitStatus == "CONSULTATIONCOMPLETED"
          ) {
            this.actionColumns[0].title = this.translationService.translate(
              "calendarview.ViewMedicalRecords"
            ); //"View Consultation";
          } else {
            this.actionColumns[0].title = this.translationService.translate(
              "calendarview.MedicalRecords"
            ); //"Start Consultation";
            // this.actionColumns[2].title = this.translationService.translate("calendarview.Discharge");
          }
        }
      });
  }

  print() {
    this.printerService.printOpenWindow = false;
    this.printerService.printDiv("Admission list");
    this.modalReference?.close();
  }

  AdmissionModalpopup(row) {
    this.admissionData = row;
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.barcodeModalContent,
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
    setTimeout(() => {
      this.ngAfterViewInit();
    }, 2000);
  }

  checkBillingPrintRights() {
    var tokenPermission = this.commonmethod.getTokenValue("Permission");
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
        if (this.commonmethod.getRights(count, 4)) {
          this.checkSattlementsPermission = true;
        } else {
          this.checkSattlementsPermission = false;
        }
      }
    }
  }
  async redirectToPrint(row: DirectAdmission) {
    this.checkBillingPrintRights();
    if (this.checkSattlementsPermission == true) {
      await this.getVisitData(row);

      this.userId = this.commonmethod.getTokenValue("UserId");
      if (this.userId) {
        const response = await this.sharedservice.getSystemSetting(this.userId);

        if (response) {
          this.facilityId = response.facilityId;
        }
      }

      this.sharedservice.getreportthermalFacility(this.facilityId).then((response: any) => {
        this.reportConfigData = response;
        console.log("Full response:", this.reportConfigData);

        if (this.reportConfigData?.thermalPrint == true) {
          this.showThermalPrintPreview(row);
        } else {
          if (this.billData.length > 0) {
            var token, decoded;
            token = localStorage.getItem("access_token");
            decoded = jwt_decode(token);
            this.userId = this.commonmethod.getTokenValue("UserId");

            this.directAdmissionService
              .pdfServiceGenerate(row.id, "A4", "SAVE", this.userId)
              .then((htmlresponse) => {
                //this.contentdata = htmlresponse.uiBodyHtml;
                //this.fileNameOfPdf = this.item.invoiceCode + "-" + this.item.firstName + "-" + this.displayDate;
                this.fileNameOfPdf = "IPDBilling-" + htmlresponse.uuid;
                this.pdfSrc =
                  "data:text/html;base64," + htmlresponse.base64String;
                //this.clearAll();
                this.is64string = true;
              });
          } else {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "BillingMain.BillNotGenerated"
              )
            );
            return;
          }
        }
      });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
    return;
  }
  // this.router.navigate(["inventory/goods-receipt/edit/" + row.id]);

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  async openPrintPreviewModal(row) {
    SwalLoaderUtility.showLoader();
    this.checkBillingPrintRights();
    if (this.checkSattlementsPermission) {
      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      this.userId = this.commonmethod.getTokenValue("UserId");
      if (this.userId) {
        const response = await this.sharedservice.getSystemSetting(this.userId);

        if (response) {
          this.facilityId = response.facilityId;
        }
      }


      this.sharedservice.getreportthermalFacility(this.facilityId).then((response: any) => {
        this.reportConfigData = response;

        if (this.reportConfigData?.thermalPrint == true) {
          this.showThermalPrintPreview(row);
          SwalLoaderUtility.hideLoader();
        } else {
          this.directAdmissionService
            .pdfServiceGenerateRuningBilling(
              row.id,
              "A4",
              "SAVE",
              this.userId,
              this.runningBillPrint
            )
            .then((htmlresponse) => {
              SwalLoaderUtility.hideLoader();
              if (!htmlresponse) {
                this.formValidationService.showFailerToast(
                  "Unable to open print preview. Please try again."
                );
                this.fileNameOfPdf = null;
                this.pdfSrc = null;
                this.is64string = false;
                return;
              }
              if (htmlresponse.errorMessage) {
                this.formValidationService.showFailerToast(htmlresponse.errorMessage);
                this.fileNameOfPdf = null;
                this.pdfSrc = null;
                this.is64string = false;
              }
              else {
                const modalRef = this.modalService.open(PrintPreviewComponent, {
                  size: 'xl',
                  backdrop: 'static'
                });
                htmlresponse.format = this.runningBillPrint;
                modalRef.componentInstance.data = htmlresponse;
                modalRef.componentInstance.onFormatChange = async (format) => {
                  const newData = await this.onChaneonFormatChange(format, row, modalRef.componentInstance.isGrouped);
                  if (newData) {
                    htmlresponse = newData;
                    modalRef.componentInstance.data = newData;
                    modalRef.componentInstance.updatePdfView();
                  }
                }
                const groupSub = modalRef.componentInstance.groupChange.subscribe(async (grouped: boolean) => {
                  const newData = await this.onChaneonFormatChange(
                    modalRef.componentInstance.selectedFormat || this.runningBillPrint,
                    row,
                    grouped
                  );
                  if (newData) {
                    htmlresponse = newData;
                    modalRef.componentInstance.data = newData;
                    modalRef.componentInstance.updatePdfView();
                  }
                });
                modalRef.result.then((result) => {
                  if (result?.action === 'print') {
                    this.fileNameOfPdf =
                      "'Runing Detail Billing-" + htmlresponse.uuid;
                    this.pdfSrc =
                      "data:text/html;base64," + htmlresponse.base64String;
                    this.is64string = true;
                  }
                }).finally(() => groupSub.unsubscribe());
              }
            })
            .catch((err) => {
              SwalLoaderUtility.hideLoader();
              this.formValidationService.showFailerToast(
                err?.error?.message || err?.message ||
                "Unable to open print preview. Please try again."
              );
            });
        }
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
        this.formValidationService.showFailerToast(
          err?.error?.message || err?.message ||
          "Unable to open print preview. Please try again."
        );
      });
    } else {
      SwalLoaderUtility.hideLoader()
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
    return;
  }

  async openIPDFinalBillPrintPreviewModal(row) {
    SwalLoaderUtility.showLoader();
    this.checkBillingPrintRights();
    if (this.checkSattlementsPermission == true) {
      await this.getVisitData(row);

      this.userId = this.commonmethod.getTokenValue("UserId");
      if (this.userId) {
        const response = await this.sharedservice.getSystemSetting(this.userId);

        if (response) {
          this.facilityId = response.facilityId;
        }
      }

      this.sharedservice.getreportthermalFacility(this.facilityId).then((response: any) => {
        this.reportConfigData = response;
        console.log("Full response:", this.reportConfigData);

        if (this.reportConfigData?.thermalPrint == true) {
          this.showThermalPrintPreview(row);
          SwalLoaderUtility.hideLoader();
        } else {
          if (this.billData.length > 0) {
            this.directAdmissionService
              .pdfServiceGenerate(row.id, "A4", "SAVE", this.userId, this.IPDBillPrint)
              .then((htmlresponse) => {
                SwalLoaderUtility.hideLoader();

                const modalRef = this.modalService.open(PrintPreviewComponent, {
                  size: 'xl',
                  backdrop: 'static'
                });
                htmlresponse.format = this.IPDBillPrint;
                modalRef.componentInstance.data = htmlresponse;
                modalRef.componentInstance.onFormatChange = async (format) => {
                  const newData = await this.onIPDBillChaneonFormatChange(format, row, modalRef.componentInstance.isGrouped);
                  if (newData) {
                    htmlresponse = newData;
                    modalRef.componentInstance.data = newData;
                    modalRef.componentInstance.updatePdfView();
                  }
                }
                const groupSub = modalRef.componentInstance.groupChange.subscribe(async (grouped: boolean) => {
                  const newData = await this.onIPDBillChaneonFormatChange(
                    modalRef.componentInstance.selectedFormat || this.IPDBillPrint,
                    row,
                    grouped
                  );
                  if (newData) {
                    htmlresponse = newData;
                    modalRef.componentInstance.data = newData;
                    modalRef.componentInstance.updatePdfView();
                  }
                });
                modalRef.result.then((result) => {
                  if (result?.action === 'print') {
                    this.fileNameOfPdf =
                      "IPD Billing-" + htmlresponse.uuid;
                    this.pdfSrc =
                      "data:text/html;base64," + htmlresponse.base64String;
                    this.is64string = true;
                  }
                }).finally(() => groupSub.unsubscribe());
              });
          } else {
            this.formValidationService.showFailerToast(
              this.translationService.translate(
                "BillingMain.BillNotGenerated"
              )
            );
            SwalLoaderUtility.hideLoader();

            return;
          }
        }
      });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
      SwalLoaderUtility.hideLoader();

    }
    return;
  }

  async onChaneonFormatChange(format, row, grouped: boolean = true) {
    SwalLoaderUtility.showLoader();
    try {
      const htmlresponse = await this.directAdmissionService
        .pdfServiceGenerateRuningBilling(
          row.id,
          "A4",
          "SAVE",
          this.userId,
          format,
          grouped
        );

      if (htmlresponse.errorMessage) {
        this.formValidationService.showFailerToast(htmlresponse.errorMessage);
        return null;
      }
      SwalLoaderUtility.hideLoader();
      htmlresponse.format = format;
      return htmlresponse;
    } catch (error) {
      SwalLoaderUtility.hideLoader();
      console.error('Error in format change:', error);
      return null;
    }
  }

  async onIPDBillChaneonFormatChange(format, row, grouped: boolean = true) {
    SwalLoaderUtility.showLoader();
    try {
      const htmlresponse = await this.directAdmissionService
        .pdfServiceGenerate(
          row.id,
          "A4",
          "SAVE",
          this.userId,
          format,
          grouped
        );

      if (htmlresponse.errorMessage) {
        this.formValidationService.showFailerToast(htmlresponse.errorMessage);
        return null;
      }
      SwalLoaderUtility.hideLoader();
      htmlresponse.format = format;
      return htmlresponse;
    } catch (error) {
      SwalLoaderUtility.hideLoader();
      console.error('Error in format change:', error);
      return null;
    }
  }

  async redirectToPrintBillling(row: DirectAdmission) {
    this.checkBillingPrintRights();
    if (this.checkSattlementsPermission) {
      var token, decoded;
      token = localStorage.getItem("access_token");
      decoded = jwt_decode(token);
      this.userId = this.commonmethod.getTokenValue("UserId");

      this.userId = this.commonmethod.getTokenValue("UserId");
      if (this.userId) {
        const response = await this.sharedservice.getSystemSetting(this.userId);

        if (response) {
          this.facilityId = response.facilityId;
        }
      }


      this.sharedservice.getreportthermalFacility(this.facilityId).then((response: any) => {
        this.reportConfigData = response;

        if (this.reportConfigData?.thermalPrint == true) {
          this.showThermalPrintPreview(row);
        } else {
          this.directAdmissionService
            .pdfServiceGenerateRuningBilling(
              row.id,
              "A4",
              "SAVE",
              this.userId
            )
            .then((htmlresponse) => {
              if (htmlresponse.errorMessage) {
                this.formValidationService.showFailerToast(htmlresponse.errorMessage);
                this.fileNameOfPdf = null;
                this.pdfSrc = null;
                this.is64string = false;
              }
              else {
                this.fileNameOfPdf =
                  "'Runing Detail Billing-" + htmlresponse.uuid;
                this.pdfSrc =
                  "data:text/html;base64," + htmlresponse.base64String;
                //this.clearAll();
                this.is64string = true;
              }
            });
        }
      });
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed")
      );
    }
    return;
  }

  showThermalPrintPreview(row: DirectAdmission) {
    console.log("Opening thermal print preview modal...", row);
    try {
      const modalRef = this.modalService.open(ThermalPrintPreviewComponent, {
        size: "lg",
        backdrop: "static",
      });

      modalRef.componentInstance.rowData = row;
      modalRef.componentInstance.userId = this.userId;
      modalRef.componentInstance.reportConfigData = this.reportConfigData;
    } catch (error) {
      console.error("Error opening modal:", error);
    }
  }

  onCloseprintpreviewClickBliing(event) {
    this.pdfSrc = undefined;
  }
}
