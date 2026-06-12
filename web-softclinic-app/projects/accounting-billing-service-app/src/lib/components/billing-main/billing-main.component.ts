import { DatePipe } from "@angular/common";
import {
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { ActivatedRoute, Router } from "@angular/router";
import {
  ModalDismissReasons,
  NgbModal,
  NgbModalRef,
  NgbTypeahead,
} from "@ng-bootstrap/ng-bootstrap";
import momentImported from "moment";
import { PatientInfo } from "patient-service-app";
import { RejectedResponse } from "pck-api";
import {
  BillingListModel,
  BillingMainList,
  BillingModel,
  StatusType,
  VisitType,
} from "../../models/billing-model";
import { BillingService } from "../../services/billing-service";
import {
  CommonDropdownModel,
  CommonMethod,
  CsvExportService,
  Filter,
  FormValidationService,
  MatSelectComponent,
  PrintpreviewComponent,
  QrCodeViewerModel,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  merge,
  switchMap,
  tap,
} from "rxjs/operators";

import { AppointmentdetailModel } from "../../models/appointmentdetail-model";
import { SharedService } from "../../services/shared.service";
import { CmnBillingFieldComponent } from "../cmn-billing-field/cmn-billing-field.component";
import { JwtHelperService } from "@auth0/angular-jwt";
import { InvoicePrintComponent } from "../billing-detail/invoice-print/invoice-print.component";
import { DomSanitizer } from "@angular/platform-browser";
import { faFileExport, faFilter } from "@fortawesome/free-solid-svg-icons";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

const moment = momentImported;
@Component({
  selector: "acc-billing-main",
  templateUrl: "./billing-main.component.html",
  styleUrls: ["./billing-main.component.scss"],
})
export class BillingMainComponent implements OnInit {
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @Input() tableListName: string = "Billing-Main-list";
  @ViewChild("content", { static: true }) content: ElementRef;
  item: BillingModel = new BillingModel();
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("cmnbill", { static: false }) cmnbill: CmnBillingFieldComponent;
  @ViewChild("printinvoiceorder", { static: true })
  printinvoiceorder: InvoicePrintComponent;

  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

  private printviewdatacontent: PrintpreviewComponent;
  @ViewChild("printviewdatacontent") set printpreviewContent(
    content: PrintpreviewComponent,
  ) {
    if (content && !this.printviewdatacontent) {
      this.printviewdatacontent = content;
    }
  }
  datasource = new MatTableDataSource<BillingModel>([]);
  closeResult: string;
  modalReference: NgbModalRef;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  selectedPatient: string = "";
  shortName: string = "";
  preparedByData: any;
  public crNo: string;
  public frmdt: any;
  public todt: any;
  public fid: string;
  public pid: string;
  public visittyp: string;
  public ststyp: string;
  doctorData: any;
  referralsData: any;
  doctorId: string = "";
  mobileNo: string = "";
  organizationName: string = "";
  selectedIdentification: string = "";
  public preparedby: string = "";
  text: string = "Out patient";
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  item2: PatientInfo = new PatientInfo();
  formGroup = new FormGroup({
    PatientName: new FormControl(null),
    FacilityName: new FormControl("", Validators.required),
    FromDate: new FormControl("", Validators.required),
    ToDate: new FormControl("", Validators.required),
    VisitType: new FormControl(null),
    StatusType: new FormControl(null),
    orderNumber: new FormControl(null),
  });
  submitted = false;
  StatusTypeData: any = [];
  VisitTypeData: any = [];
  //facilityData: any = [];
  AppintmentData: AppointmentdetailModel[] = [];
  searching = false;
  searchFailed = false;
  statusTypeData = StatusType;
  visitTypeData = VisitType;
  statusTypeenumData = [];
  visitTypeenumData = [];
  patientData: any = [];
  prefixTypeData: any = [];
  public Page: Date;
  departmentdata: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  ganderdata: CommonDropdownModel[] = [];
  visitEnumdata: CommonDropdownModel[] = [];
  patientTrackingData: CommonDropdownModel[] = [];
  qrcodeviewer: QrCodeViewerModel;
  usertenantid = this.common.getTokenValue("TenantId");
  widget: any;
  contentdata: any;
  pdfSrc: any;
  defaultfooter: boolean = true;
  //selectedfacilityid: any;
  selectedFacility: any;
  billingDashboardDto: any;
  visitEntryData: any;
  directionData: any;
  clinicId: string;
  serviceId: string;
  depId: string;
  appointmentData: any;
  wardData: any;
  roomData: any;
  bedData: any;
  patientList = [];
  mainreportviewerComponentPath: string;
  modulename: string;
  jsonvalue: any;
  htmlHeaderData: any;
  htmlReportFooteData: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  htmltopdfstring: any;
  htmlstring: string;
  footerImage: any;
  checkSattlementsPermission: boolean = false;
  billAdjustmentData: any;
  invoiceId: string;
  Isviewsummary: boolean = false;
  identificationData = [];
  IsSelectedFilters: boolean = false;
  faFilter = faFilter;
  faFileExport = faFileExport;
  isApiInProgress: boolean = false;
  userId: string;
  employeeData: any;
  walkinpatientData: any[] = [];

  constructor(
    public modalService: NgbModal,
    private billingService: BillingService,
    private router: Router,
    private route: ActivatedRoute,
    public datepipe: DatePipe,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public jwtHelperService: JwtHelperService,
    public common: CommonMethod,
    public sanitizer: DomSanitizer,
    private commonMethod: CommonMethod,
    private csvexportservice: CsvExportService,
  ) {
    this.statusTypeenumData = Object.keys(this.statusTypeData).filter(
      (f) => !isNaN(Number(f)),
    );
    this.visitTypeenumData = Object.keys(this.visitTypeData).filter(
      (f) => !isNaN(Number(f)),
    );
  }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.item.fromDate = new Date();
    this.item.toDate = new Date();
    this.userId = this.common.getTokenValue("UserId");

    this.sharedService
      .fetch_Enum_From_PatientService("Gender")
      .then((response: any) => {
        this.ganderdata = response;
      });

    this.sharedService
      .fetch_Enum_From_PatientService("ApplicableVisitType")
      .then((response: any) => {
        this.visitEnumdata = response;
      });

    this.sharedService.getIdentificationType("", "").then((res) => {
      this.identificationData = res.value;
    });

    // this.billingService.getvisittypelist().then((response: any) => {
    //   this.VisitTypeData = response;
    // });
    // this.billingService.fetch_Enum("VisitTypeList").then((response: any) => {
    //   this.VisitTypeData = response;
    // });
    this.billingService.fetch_Enum("StatusType").then((response: any) => {
      this.StatusTypeData = response;
    });

    this.sharedService.getprefix("", "").then((response: any) => {
      this.prefixTypeData = response.value;
    });

    this.sharedService.getDepartmentList("", "").then((response: any) => {
      this.departmentdata = response.value;
    });

    // this.sharedService.getlocationList("", "").then((response: any) => {
    //   this.clinicData = response.value;
    // });

    this.sharedService.fetchOdataPatientTracking("", "").then((response) => {
      this.patientTrackingData = response.value;
    });

    var data = localStorage.getItem(
      this.translationService.translate("LocalStorageConstant.WardMaster"),
    );

    this.prepareDataSource();

    this.ststyp = "Pending for Invoice";
    this.visittyp == "ALL";
  }

  onOrderNumberChange(value: string) {
    this.item.orderNumber = value;
  }

  onviewSummary() {
    this.Isviewsummary = !this.Isviewsummary;
    if (this.Isviewsummary == true) {
      this.sharedService.getDashboardWidget().then((response: any) => {
        this.widget = response["widget"];
        for (let index = 0; index < this.widget.length; index++) {
          this.widget[index].data = JSON.parse(this.widget[index].data);
          this.widget[index].style = JSON.parse(this.widget[index].style);
        }
      });
    }
  }

  onSelectFilters() {
    // cmn-billing-field's own ngOnInit calls getFacility/getStore when the
    // panel mounts, and the table was already bound + initially loaded in
    // ngOnInit. The previous setTimeout(... refresh()) here was both redundant
    // and racy: the in-flight refresh held isApiInProgress=true, so a quick
    // Search click after changing Status Type was rejected at the
    // prepareDataSource() guard and the filter never applied (#5770).
    this.IsSelectedFilters = !this.IsSelectedFilters;
  }
  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }
  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      merge(this.focus$),
      tap(() => (this.searching = true)),
      switchMap((term) =>
        this.sharedService.search(term, "code", "code", "").pipe(
          tap((data) => {
            this.searchFailed = false;
          }),
          catchError(() => {
            this.searchFailed = true;
            return of([]);
          }),
        ),
      ),
      tap(() => (this.searching = false)),
    );
  // search = (text$: Observable<string>) =>
  //   text$.pipe(
  //     debounceTime(300),
  //     distinctUntilChanged(),
  //     merge(this.focus$),
  //     tap(() => this.searching = true),
  //     switchMap(term =>
  //       this.sharedService.search(term).pipe(
  //         tap(() => {

  //           this.searchFailed = false;
  //         }),
  //         catchError(() => {
  //           this.searchFailed = true;
  //           return of([]);
  //         }))
  //     ),
  //     tap(() => this.searching = false)
  //   );

  onselectpatient(event) {
    this.item.patientName = event.item.name;
    this.item.patientId = event.item.id;
    // this.item.patientId = $event.item.id;
    // this.item.name = $event.item.name;
    // this.fetchData();
  }

  selectChangeHandler(event) {
    this.item.facilityId = event;
  }
  searchAppointment(event) {
    SwalLoaderUtility.showLoader();
    console.log("DATA");
    this.submitted = true;
    this.frmdt = event.fromDate;
    this.todt = event.toDate;
    this.item.fromDate = event.fromDate;
    this.item.toDate = event.toDate;
    this.fid = event.facilityId;
    this.pid = this.item2.patientId ? this.item2.patientId : "";
    //  this.pid = this.item.patientName ? event.patientId : "";
    this.visittyp = event.visitType;
    this.ststyp = event.statusType;
    this.doctorId = event.preparedby;
    this.doctorId = event.consultentdoctorname;
    this.item.orderNumber = event.orderNumber;
    this.selectedFacility = this.fid;
    // this.prepareDataSource();
    this.tableComponent.refresh();
  }

  visitTypeChangeHandler(event: any) {
    this.item.visitType = event;
  }
  statusTypeChangeHandler(event: any) {
    this.item.statusType = event;
  }
  private prepareDataSource() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          this.ProcessDataMapping(filter).then((response: any) => {
            this.isApiInProgress = false;
            SwalLoaderUtility.hideLoader();
            resolve(response);
          });
          // const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
          // this.frmdt = new Date(this.item.fromDate).toDateString();
          // this.todt = new Date(this.item.toDate).toDateString();
          // // // if(this.frmdt === undefined && this.todt === undefined) {
          // // //   this.frmdt = new Date(this.item.fromDate).toDateString();
          // // //   this.todt = new Date(this.item.toDate).toDateString();
          // // // } else {
          // // //   this.todt = new Date(this.item.toDate).toDateString();
          // // //   this.frmdt = new Date(this.item.fromDate).toDateString();
          // // // }

          // this.fid = this.item.facilityId ? this.item.facilityId : this.cmnbill.item.facilityId;
          // var filterVisitEntry = new Filter();
          // filterVisitEntry.perPage = 10000;
          // this.sharedService.getVisitList(filterVisitEntry, selectedId, this.pid, this.fid, this.clinicId, this.doctorId, this.serviceId, this.depId, this.visittyp, this.frmdt, this.todt).then((responseVisitList: any) => {
          //   var data = new BillingMainList();
          //   data.filter = filter;
          //   data.Status = this.ststyp;
          //   var apIds = responseVisitList.body ? responseVisitList.body.map(x => x.refId) : ["00000000-0000-0000-0000-000000000000"];
          //   //this.getAppointmentList(apIds).then(() => {

          //   data.visitEntriesList = responseVisitList.body ? this.mapCommanModel(responseVisitList.body, false) : [];
          //   this.billingService.getBillinSummaryList(data).then((responseData: any) => {
          //     this.billingDashboardDto = responseData;
          //   });
          //   data.filter = filter;
          //   data.Status = this.ststyp;

          //   this.billingService.getBillingList(data).then((responseapoinment: any) => {
          //     // this.billingService
          //     //   .getappoinmetns(filter, selectedId, this.frmdt, this.todt, this.fid, this.pid, this.ststyp, this.visittyp)
          //     //   .then((responseapoinment: any) => {
          //     var appids = responseapoinment.body.length > 0 ? responseapoinment.body.map(x => x.appointmentId) : ["00000000-0000-0000-0000-000000000000"];
          //     var appointmentPatientList = responseapoinment.body.filter((item, i, arr) => arr.findIndex((t) => t.patientId === item.patientId) === i);
          //     var patientids = appointmentPatientList.length > 0 ? appointmentPatientList.map(k => k.patientId) : ["00000000-0000-0000-0000-000000000000"];

          //     this.getVisitEntry(appids, patientids).then(async () => {
          //       var clinicids = this.visitEntryData.map(x => x.clinicId).filter((value, index, self) => self.indexOf(value) === index);
          //       if(clinicids.length > 0 && clinicids[0] != "00000000-0000-0000-0000-000000000000") {
          //         await this.sharedService.getLocationName(clinicids).then((response) => {
          //           this.clinicData = response;
          //         });
          //       }
          //       responseapoinment.body.forEach((element: AppointmentdetailModel) => {
          //         var visit = this.visitEntryData.find(x => x.refId == element.appointmentId);
          //         if(visit) {
          //           element.visitNumber = visit.code;
          //           element.departmentId = this.departmentdata.find((x) => x.id == visit.departmentId) ? this.departmentdata.find((x) => x.id == visit.departmentId).displayName : "";
          //           element.clinicId = this.clinicData.find((x) => x.id == visit.clinicId) ? this.clinicData.find((x) => x.id == visit.clinicId).displayName : "";
          //           element.displayVisitType = this.visitEnumdata.find((x) => x.id == visit.visitType) ? this.visitEnumdata.find((x) => x.id == visit.visitType).displayName : "";
          //         }
          //         if(visit.visitType == "INPATIENT") {
          //           var direction = this.directionData.find(x => x.id == visit.refId);
          //           if(direction) {
          //             const wardinfo = this.wardData.find(
          //               (x) => x.id === direction.wardId
          //             );
          //             if(wardinfo) {
          //               element.departmentId = wardinfo.displayName;
          //             }
          //             var location = "";
          //             const roomInfo = this.roomData.find(
          //               (x) => x.id === direction.roomId
          //             );
          //             if(roomInfo && roomInfo.displayName) {
          //               location = roomInfo.displayName;
          //             }

          //             const bedinfo = this.bedData.find(
          //               (x) => x.id === direction.bedId
          //             );
          //             if(bedinfo) {
          //               location = " " + bedinfo.displayName;
          //             }
          //             element.clinicId = location;
          //           }
          //         }
          //         var patientData = this.patientList.find(x => x.id == element.patientId);
          //         //this.sharedService.getPatientregistration(element.patientId).then((response: any) => {
          //         if(patientData) {
          //           var prifix = this.prefixTypeData.find((x) => x.id === patientData.patientprefixId);
          //           if(prifix == undefined) {
          //             var prifixname = "";
          //           }
          //           else {
          //             prifixname = prifix.name;
          //           }
          //           element.name = prifixname + " " + patientData.displayName;
          //           element.firstName = patientData.firstName;
          //           element.email = patientData.patientContactDetails[0].emailId;
          //           element.gender = patientData.gender;
          //           element.CrNo = patientData.code;

          //           const StatusType = this.StatusTypeData.find(
          //             (x) => x.id === element.statusType
          //           );
          //           if(StatusType) {
          //             element.statusType = StatusType.displayName;
          //           }
          //           const gandar = this.ganderdata.find(
          //             (y) => y.id === patientData.gender
          //           );
          //           if(gandar) {
          //             element.ageCalculation = this.commonMethod.CalculateAgeGender(patientData.dob, gandar.displayName);
          //           }
          //           if(element.visitType == "LABORATORY") {
          //             const doctor = this.referralsData.find((x) => x.id == element.doctorId);
          //             element.consultantdr = doctor?.displayName;
          //             if(doctor && element.statusType !== "Pending for Invoice") {
          //               element.doctorName = doctor?.displayName;
          //             }
          //             else {
          //               element.doctorName = "";
          //             }
          //           }
          //           else {
          //             const doctor = this.doctorData.find((x) => x.id == element.doctorId);
          //             element.consultantdr = doctor?.displayName;
          //             if(doctor && element.statusType !== "Pending for Invoice") {
          //               element.doctorName = doctor?.displayName;
          //             }
          //             else {
          //               element.doctorName = "";
          //             }
          //           }
          //           // element.registrationDate = this.datepipe.transform(new Date(Date.parse(patientData.registrationDate)), this.commonMethod.inputMomentDateFormat);
          //           element.cash = "Cash";
          //           element.appointmentDate = this.datepipe.transform(element.appointmentDate, this.commonMethod.datepipeFormat);

          //         }
          //         if(element.status == "Refund" || element.status == "Cancelled") {
          //           element.statusType = element.status == "Refund" ? "Refund" : "Cancelled Invoice"
          //         }

          //         if(element.patientTrackingId) {
          //           element.patientTrackingName = this.patientTrackingData.find((x) => x.id == element.patientTrackingId) ? this.patientTrackingData.find((x) => x.id == element.patientTrackingId).displayName : "";
          //         }
          //         //});
          //       })
          //       SwalLoaderUtility.hideLoader();
          //       resolve(responseapoinment);
          //     })
        }).catch((reason) => {
          this.isApiInProgress = false;
          SwalLoaderUtility.hideLoader();
        }),
      // })
      // })
      // })
    );
    this.tableComponent.refresh();
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "name") {
      if (selectedColumn) this.pid = selectedColumn.id;
      else this.pid = "";
    }
    if (event.columnName === "shortName") {
      if (selectedColumn) this.shortName = selectedColumn.name;
      else this.shortName = "";
    }
    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    if (event.columnName === "preparedBy") {
      if (selectedColumn) this.doctorId = selectedColumn.id;
      else this.doctorId = "";
    }
    if (event.columnName === "consultantdr") {
      if (selectedColumn) this.doctorId = selectedColumn.id;
      else this.doctorId = "";
    }
    if (event.columnName === "mobileNo") {
      if (selectedColumn) this.mobileNo = selectedColumn.id;
      else this.mobileNo = "";
    }
    if (event.columnName === "patientIdentification") {
      if (selectedColumn) this.selectedIdentification = selectedColumn.id;
      else this.selectedIdentification = "";
      console.log(selectedColumn);
    }
    if (event.columnName === "organizationName") {
      if (selectedColumn) this.organizationName = selectedColumn.id;
      else this.organizationName = "";
    }
    this.tableComponent.refresh();
  }

  // private BindPatientMasterData(): Promise<void> {
  //   return new Promise((resolve) => {
  //     let current = this;
  //     Promise.all<CommonDropdownModel[]>([
  //       this.sharedService.geConsultingDoctorList(),
  //     ]).then(function (response: any) {
  //       current.preparedByData = response[0];
  //       current.doctorData = response[0];
  //       resolve();
  //     });
  //   });
  // }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "payment",
      //title: "Invoice",
      title: "Common.CreateInvoice",
      click: (row: any) => {
        this.redirectToInvoice(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.isInvoice ||
          row.status == "Refund" ||
          row.status == "Cancelled" ||
          row.status == "Partialcancelled" ||
          row.status == "Partialrefund"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "payment",
    //   title: "Common.ApplyDiscount",
    //   click: (row: any) => {
    //     if(row.isInvoice) {
    //       this.redirectToApplyDiscount(row);
    //     } else {
    //       this.formValidationService.showFailerToast(
    //         this.translationService.translate("showSuccessToast.CreateInvoice")
    //       );
    //     }
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(//       row.isSettlement ||
    //       row.status == "Refund" ||
    //       row.status == "Cancelled"
    //     ) {
    //       return false;
    //     } else if(row.isInvoice) {
    //       return true;
    //     } else {
    //       return false;
    //     }
    //   },
    // },
    {
      icon: "payment",
      // title: "Settlement",
      title: "Common.Settlement",
      click: (row: any) => {
        if (row.isInvoice) {
          this.redirectToSettlement(row);
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.CreateInvoice"),
          );
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.isSettlement ||
          row.status == "Refund" ||
          row.status == "Cancelled" ||
          row.status == "Partialcancelled" ||
          row.status == "Partialrefund"
        ) {
          return false;
        } else if (row.isInvoice) {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "",
      title: "Common.RefundBill",
      click: (row: any) => {
        if (row.isInvoice) {
          this.redirectToCancellations(row);
        } else {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.CreateInvoice"),
          );
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.status == "Refund" ||
          row.status == "Cancelled" ||
          row.visitType == "PHARMACY" ||
          row.status == "Partialcancelled" ||
          row.status == "Partialrefund"
        ) {
          return false;
        } else if (row.isInvoice) {
          return true;
        } else if (row.isSettlement) {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "print",
      title: "Common.Print",
      //title: this.Print = this.translationService.translate("Common.Print"),
      click: (row: any) => {
        this.invoiceId = row.invoiceId;
        var tokenValue = this.jwtHelperService.decodeToken(
          localStorage.getItem("access_token"),
        );
        if (tokenValue) {
          var permission = tokenValue.Permission;
          permission = JSON.parse(permission);
          var getfilterPermistion = permission.find(
            (x) => x.Name == "Billing Reports" || x.Name == "CB",
          );
          var count = parseInt(getfilterPermistion.permission);
          if (this.common.getRights(count, 16)) {
            this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
            this.decodeURI(row.invoiceId).then((qrresponse) => {
              qrresponse.moduleId = this.jsEncode(qrresponse.moduleId);
              qrresponse.reportId = this.jsEncode(qrresponse.reportId);
              qrresponse.tenantId = this.jsEncode(qrresponse.tenantId);
              var url =
                location.origin.toString() +
                this.mainreportviewerComponentPath +
                qrresponse.moduleId +
                "/" +
                qrresponse.reportId +
                "/" +
                qrresponse.tenantId;
              this.jsonvalue = url;
            });
            this.contentdata = undefined;
            // // this.sharedService.getFacility(row.facilityId).then((facilityinfo) => {
            // //   if(facilityinfo.base64FooterHead) {
            // //     this.footerImage = this.sanitizer.bypassSecurityTrustUrl(facilityinfo.base64FooterHead);
            // //   } else {
            // //     this.footerImage = '';
            // //   }
            // // });

            //this.contentdata = this.printinvoiceorder.printinvoice(row.invoiceId, "billinglist", true);
            // this.printcomponent.ngOnInit();
            this.contentdata = "";
            var date = this.datepipe.transform(
              new Date(),
              this.common.datepipeFormat,
            );
            var disDate = date.toString().replace("/", "");
            var displayDate = disDate.toString().replace("/", "");
            this.defaultfooter = false;
            //this.jsonvalue = "https://demo.softclinicgenx.com:9091/";
            // this.jsonvalue =
            // {
            //   UserDetail: {
            //     "Patient Id": row.patientId,
            //     "Name": row.firstName,
            //     "Bill /Invoice ID": row.invoiceId,
            //     "Date & Time": this.datePipe.transform(row.invoiceDate, this.common.dateTimepipeFormat),
            //     "Total Amount": row.inoviceTotal,
            //   },
            // }
            this.printinvoiceorder.jsonvalue = this.jsonvalue;
            if (row.visitType === "INPATIENT") {
              this.sharedService
                .pdfServiceGenerate(
                  row.appointmentId,
                  "A4",
                  "SAVE",
                  this.userId,
                )
                .then((htmlresponse) => {
                  this.fileNameOfPdf = "IPDBilling-" + htmlresponse.uuid;
                  this.pdfSrc =
                    "data:text/html;base64," + htmlresponse.base64String;
                });
            } else {
              this.printinvoiceorder
                .invoiceData(row.invoiceId, "A4", "PREVIEW", "")
                .then((htmlresponse) => {
                  this.contentdata = htmlresponse.uiBodyHtml;
                  this.pdfSrc =
                    "data:text/html;base64," + htmlresponse.base64String;
                  // // this.htmlHeaderData = this.printinvoiceorder.headerData();
                  // // this.htmlReportFooteData = this.printinvoiceorder.footerData();
                  //this.htmlHeaderData = headerHtml;
                  //this.htmlFooterdata = this.printinvoiceorder.footerData();
                  //this.htmlFooterdata = footerHtml;
                  this.fileNameOfPdf =
                    row.inoviceCode +
                    "-" +
                    row.firstName.replace(" ", "-") +
                    "-" +
                    displayDate;
                  this.ToUserMail = row.emailId;
                  // // this.htmltopdfstring = this.htmlHeaderData + this.contentdata + this.htmlReportFooteData;
                  // // this.htmltopdfstring = this.htmltopdfstring.replace(/\x3C!--.*?-->/sg, "");
                  // // this.htmltopdfstring = this.htmltopdfstring.replace('<img ', '<img style="height: 100px;"');
                  // // this.htmltopdfstring = this.htmltopdfstring.replace('max-width: 950px; ', '');
                  var myInterval = setInterval(() => {
                    this.getHtmlString();
                  }, 1000);
                  setTimeout(() => {
                    clearInterval(myInterval);
                  }, 5000);
                });

              // this.printinvoiceorder.invoiceData(row.invoiceId).then((htmlresponse) => {
              //   this.htmlFooterdata = "<div></div>";
              //   var headerHtml = this.printinvoiceorder.headerData();
              //   this.htmlHeaderData = headerHtml;
              //   //var footerhtml=this.printinvoiceorder.footerData();
              //   //this.htmlHeaderData = "<div></div>";
              //   this.contentdata = htmlresponse;
              //   this.fileNameOfPdf = row.inoviceCode + "_" + row.firstName;
              //   this.ToUserMail = row.emailId;
              // });

              // this.printinvoiceorder.printinvoice(row.invoiceId, "billinglist", true).then((response) => {
              //   if(response) {
              //     this.contentdata = response;
              //   }

              // });
              //  this.printcomponent.printData();
              //window.open(window.location.href, "_blank");
              // this.router.navigate(["/accounts/print", row.invoiceId]);
            }
          } else {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.RoleRightsMsg"),
            );
          }
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.statusType == "Pending for Invoice" ||
          row.visitType == "PHARMACY"
        ) {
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
      icon: "payment",
      title: "Payment.amendment",
      click: (row: any) => {
        this.redirectToAmendment(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (!row.isInvoice || row.visitType !== "INPATIENT") {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "payment",
    //   title: "BillAdjustment.BillAdjustment",
    //   click: (row: any) => {
    //     this.redirectBillAdjustment(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.isInvoice || row.visitType == "OUTPATIENT" || row.status == "Refund" || row.status == "Cancelled" || row.visitType == "PHARMACY") {
    //       return false;
    //     } else {
    //       return true;
    //     }

    //   }
    // },
    // {
    //   icon: "payment",
    //   title: "IpdBilling.IpdBilling",
    //   click: (row: any) => {
    //     this.redirectIpdBillingDetails(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.isInvoice || row.visitType == "OUTPATIENT" || row.status == "Refund" || row.status == "Cancelled" || row.visitType == "PHARMACY") {
    //       return false;
    //     } else {
    //       return true;
    //     }

    //   }
    // }
  ];

  redirectToAmendment(row) {
    this.router.navigate([
      "accounts/billing-amendment",
      row.patientId,
      row.invoiceId,
      row.doctorId,
    ]);
  }

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  decodeURI(invoiceId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "bill";
      // var qrjson = { moduleid: this.modulename, reportid: invoiceId, userid: this.usertenantid }
      this.qrcodeviewer = new QrCodeViewerModel();
      // var qrjsonstring = JSON.stringify(qrjson);
      // this.sharedService.getQrencodedata(qrjsonstring, "false").then((qrresponse) => {
      //   var data = qrresponse;
      // });
      this.sharedService
        .getEncodeDatareportdata(
          this.modulename,
          invoiceId,
          this.usertenantid,
          "false",
        )
        .then((reportresponse) => {
          this.qrcodeviewer = reportresponse;
          ////var url = location.origin.toString() + this.mainreportviewerComponentPath + this.qrcodeviewer.moduleId + this.qrcodeviewer.reportId + this.qrcodeviewer.tenantId;
          resolve(this.qrcodeviewer);
        });
    });
  }
  getHtmlString() {
    if (document.getElementById("contentToConvert")) {
      this.htmlstring = document.getElementById("contentToConvert").innerHTML;
    }
  }

  checkpermission() {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "Billing & Sattlements" ||
          x.Name == "CB" ||
          x.name == "Billing Setup" ||
          x.name == "Billing Reports",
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
  }

  checkSampleCollation(data): Promise<any> {
    return new Promise((resolve, reject) => {
      this.sharedService
        .getRequisitionStatus(
          "requisitionentryId eq " + data.appointmentId + "",
          "RequisitionentryId,ReqStatus",
          false,
        )
        .then((result) => {
          if (result.value.length > 0) {
            if (
              result.value[0].reqStatus == "SAMPLECOLLECTED" ||
              result.value[0].reqStatus == "SAMPLERECEIVED" ||
              result.value[0].reqStatus == "SAMPLEACCEPTED" ||
              result.value[0].reqStatus == "RESULTENTERED" ||
              result.value[0].reqStatus == "RESULTCERTIFIED"
            ) {
              resolve(true);
            } else {
              resolve(false);
            }
          } else {
            resolve(false);
          }
        });
    });
  }

  redirectToSettlement(row: AppointmentdetailModel) {
    this.checkpermission();
    // var emloyeeId = this.commonMethod.getTokenValue("employeeId");
    if (
      // emloyeeId == "" ||
      // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
      // emloyeeId == row.doctorId ||
      this.checkSattlementsPermission == true
    ) {
      if (
        row.isPartialSettlement === true ||
        row.isSettlement === true ||
        row.ispendingforSettlement === true
      ) {
        this.router.navigate([
          "accounts/settlement/edit",
          row.settlementId,
          row.CrNo,
          row.appointmentId,
          row.visitType,
        ]);
      } else {
        this.router.navigate([
          "accounts/settlement/create",
          row.appointmentId,
          row.patientId,
          row.CrNo,
          row.visitNumber,
          row.visitType,
        ]);
      }
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed"),
      );
      return;
    }
  }

  redirectToInvoice(row: AppointmentdetailModel) {
    this.checkpermission();
    // var emloyeeId = this.commonMethod.getTokenValue("employeeId");
    if (
      this.checkSattlementsPermission == true
      // emloyeeId == "" ||
      // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
      // emloyeeId == row.doctorId
    ) {
      this.router.navigate([
        "accounts/invoice/create",
        row.appointmentId,
        row.patientId,
        row.CrNo,
        row.visitNumber,
        row.visitType,
      ]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed"),
      );
      return;
    }
  }

  redirectToApplyDiscount(row: AppointmentdetailModel) {
    this.checkpermission();
    if (this.checkSattlementsPermission == true) {
      this.router.navigate([
        "accounts/apply-discount",
        row.patientId,
        row.invoiceId,
        row.settlementId,
      ]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed"),
      );
      return;
    }
  }

  async redirectToCancellations(row: AppointmentdetailModel) {
    this.checkpermission();
    var isSampleCollected = await this.checkSampleCollation(row);
    if (isSampleCollected) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("BillingMain.CancellationValidation"),
      );
      return;
    }

    // var emloyeeId = this.commonMethod.getTokenValue("employeeId");
    // if ((emloyeeId == "" || emloyeeId == "00000000-0000-0000-0000-000000000000" || emloyeeId == row.doctorId) && this.checkSattlementsPermission == true) {
    if (row.isInvoice === true) {
      this.router.navigate([
        "accounts/cancellation",
        row.appointmentId,
        row.patientId,
        row.CrNo,
        row.visitNumber,
        row.visitType,
        row.facilityId,
      ]);
    }
    // } else {
    //   this.formValidationService.showFailerToast(this.translationService.translate("Common.BillNotAllowed"));
    //   return;
    // }
  }

  redirectToDeposit(row: AppointmentdetailModel) {
    this.checkpermission();
    var emloyeeId = this.commonMethod.getTokenValue("employeeId");
    if (
      // emloyeeId == "" ||
      // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
      // emloyeeId == row.doctorId ||
      this.checkSattlementsPermission == true
    ) {
      this.router.navigate([
        "accounts/deposit",
        row.appointmentId,
        row.patientId,
        row.CrNo,
        row.visitNumber,
        row.visitType,
      ]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed"),
      );
      return;
    }
  }

  redirectToRefund(row: AppointmentdetailModel) {
    this.checkpermission();
    var emloyeeId = this.commonMethod.getTokenValue("employeeId");
    if (
      // emloyeeId == "" ||
      // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
      // emloyeeId == row.doctorId ||
      this.checkSattlementsPermission == true
    ) {
      this.router.navigate([
        "accounts/refund",
        row.appointmentId,
        row.patientId,
        row.CrNo,
        row.visitNumber,
        row.visitType,
      ]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed"),
      );
      return;
    }
  }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      },
    );
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openContact(content) {
    const modal = this.modalService.open(content, {
      size: "lg",
    });
    modal.result.then(
      () => {
        console.log("When user closes");
      },
      () => { },
    );
  }
  onPatientDetailSelect(event: any) {
    this.sharedService.getPatientregistration(event.id).then((response) => {
      this.item.patientName = response["patregi"].code;
      this.item.patientId = response["patregi"].id;
      this.modalService.dismissAll();
    });
  }

  onCancel() {
    this.modalService.dismissAll();
  }

  ////01-02-21////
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

  CallBackPatientInfo(event) {
    this.item2 = event;
  }
  selectedfacilityid(response) {
    this.selectedFacility = response;
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === "FromDate") this.item.fromDate = datevalue;
    else if (fieldName === "ToDate") {
      this.item.toDate = datevalue;
    }
  }

  // getFacility(): Promise<void> {
  //   return new Promise((resolve) => {
  //     this.sharedService.getfacilitylist("", "").then((response: any) => {
  //       //this.facilityData = response.value;
  //       this.FacilityNameComponent.setDataSource(response.value);
  //       this.item.facilityId = response.value[0].id;
  //       resolve(response.value);
  //     });
  //   });
  // }

  mapCommanModel(object: any, isAppointmentCall: boolean) {
    var roleItems = [];
    if (isAppointmentCall) {
      object.forEach((element) => {
        var modal = new BillingListModel();
        modal.appointmentIdRefId = element.id;
        modal.departmentId = element.departmentId;
        modal.clinicId = element.clinicId;
        modal.facilityId = element.facilityId;
        modal.serviceId = "00000000-0000-0000-0000-000000000000";
        modal.createdAt = element.appointmentDate;
        modal.visitType = element.visitType ? element.visitType : "";
        modal.statusType = element.statusType ? element.statusType : "";
        modal.patientId = element.patientId;
        modal.code = element.code;
        modal.doctorId = element.doctorId;
        roleItems.push(modal);
      });
    } else {
      object.forEach((element) => {
        var modal = new BillingListModel();
        modal.appointmentIdRefId = element.refId;
        modal.departmentId = element.departmentId;
        modal.clinicId = element.clinicId;
        modal.facilityId = element.facilityId;
        modal.serviceId = "00000000-0000-0000-0000-000000000000";
        modal.createdAt = element.createdAt;
        modal.visitType = element.visitType ? element.visitType : "";
        modal.statusType = element.statusType ? element.statusType : "";
        modal.patientId = element.patientId;
        modal.code = element.code;
        modal.doctorId = element.doctorId;
        roleItems.push(modal);
      });
    }
    return roleItems;
  }

  getVisitEntry(appointmentId: any, patientIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getVisitEntryOdata(
          "refId in (" + appointmentId + ")",
          "id,visitType,refId,patientId,facilityId,departmentId,clinicId,doctorId,code",
        ),
        this.sharedService.geConsultingDoctorList(),
        this.sharedService.fetchOdataDirecation(
          "id in (" + appointmentId + ")",
          "*",
        ),
        this.sharedService.getLocationListExpan(
          "locationtypeId  eq 'WARD'",
          "id,name,displayName",
          false,
          "locationHierarchy",
        ),

        this.sharedService.getLocationList("locationtypeId  eq 'ROOM'", ""),
        this.sharedService.fetchOdataBedData("", ""),
        this.sharedService.getPatientListDist(patientIds),
        this.sharedService.getReferralss("", "name,displayName,id,referredBy"),
        this.sharedService.getEmployeeList("", ""),
        this.sharedService.getbyPatientIds(patientIds),
      ]).then(function (response: any) {
        current.visitEntryData = response[0].value;
        current.preparedByData = response[1];
        current.doctorData = response[1];
        current.directionData = response[2].value;
        current.wardData = response[3].value;
        current.roomData = response[4].value;
        current.bedData = response[5].value;
        current.patientList = response[6];
        current.referralsData = response[7].value;
        current.employeeData = response[8].value;
        current.walkinpatientData = response[9];
        resolve();
      });
    });
  }

  // getAppointmentList(appointmentId: any): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     Promise.all<any>([
  //       this.sharedService.getappointmentList("id in (" + appointmentId + ")", "id,serviceId"),
  //     ]).then(function (response: any) {
  //       current.appointmentData = response[0].value;
  //       resolve();
  //     });
  //   });
  // }

  redirectBillAdjustment(row: AppointmentdetailModel) {
    this.checkpermission();
    var emloyeeId = this.commonMethod.getTokenValue("employeeId");
    if (
      // emloyeeId == "" ||
      // emloyeeId == "00000000-0000-0000-0000-000000000000" ||
      // emloyeeId == row.doctorId ||
      this.checkSattlementsPermission == true
    ) {
      this.router.navigate([
        "accounts/billAdjustment",
        row.appointmentId,
        row.patientId,
        row.CrNo,
        row.visitNumber,
        row.visitType,
      ]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed"),
      );
      return;
    }
  }

  onPrintPaperChange(event) {
    if (this.printviewdatacontent) {
      this.billingService
        .pdfServiceGenerate(this.invoiceId, event, "PREVIEW", "")
        .then((htmlresponse) => {
          this.printviewdatacontent.printcontent =
            this.sanitizer.bypassSecurityTrustHtml(htmlresponse.uiBodyHtml);
        });
    }
  }

  onCloseprintpreviewClick(event) {
    this.pdfSrc = undefined;
  }

  ExportCSV(event) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
      );
    });
  }
  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId =
        this.selectedCodeId || this.selectedNameId || this.selectedPatient;
      const pateintId =
        this.pid || this.mobileNo || this.selectedIdentification;
      this.frmdt = new Date(this.item.fromDate).toDateString();
      this.todt = new Date(this.item.toDate).toDateString();
      // this.fid = this.item.facilityId;
      if (this.visittyp == "ALL") {
        this.visittyp = "";
      }
      this.sharedService
        .getVisitList(
          filter,
          selectedId,
          pateintId,
          this.fid,
          this.clinicId,
          this.doctorId,
          this.serviceId,
          this.depId,
          this.visittyp,
          this.frmdt,
          this.todt,
        )
        .then((responseVisitList: any) => {
          var data = new BillingMainList();
          data.filter = filter;
          // if(this.ststyp == undefined) {
          //   this.ststyp = 'Pending for Invoice';
          // }

          data.Status = this.ststyp;
          var apIds = responseVisitList.body
            ? responseVisitList.body.map((x) => x.refId)
            : ["00000000-0000-0000-0000-000000000000"];
          //this.getAppointmentList(apIds).then(() => {

          data.visitEntriesList = responseVisitList.body
            ? this.mapCommanModel(responseVisitList.body, false)
            : [];
          this.billingService
            .getBillinSummaryList(data)
            .then((responseData: any) => {
              this.billingDashboardDto = responseData;
            });
          data.filter = filter;
          data.Status = this.ststyp;
          data.OrderNumber = this.item.orderNumber;
          data.organizationName = this.organizationName;

          this.billingService
            .getBillingMainList(data)
            .then(
              (responseapoinment: any) => {
                // this.billingService
                //   .getappoinmetns(filter, selectedId, this.frmdt, this.todt, this.fid, this.pid, this.ststyp, this.visittyp)
                //   .then((responseapoinment: any) => {
                const billingRows: any[] = responseapoinment?.body ?? [];
                responseapoinment = responseapoinment ?? { body: billingRows };
                responseapoinment.body = billingRows;
                var appids =
                  billingRows.length > 0
                    ? billingRows.map((x) => x.appointmentId)
                    : ["00000000-0000-0000-0000-000000000000"];
                var appointmentPatientList = billingRows.filter(
                  (item, i, arr) =>
                    arr.findIndex((t) => t.patientId === item.patientId) === i,
                );
                var patientids =
                  appointmentPatientList.length > 0
                    ? appointmentPatientList.map((k) => k.patientId)
                    : ["00000000-0000-0000-0000-000000000000"];

                this.getVisitEntry(appids, patientids).then(async () => {
                  var clinicids = this.visitEntryData
                    .map((x) => x.clinicId)
                    .filter(
                      (value, index, self) => self.indexOf(value) === index,
                    );
                  if (
                    clinicids.length > 0 &&
                    clinicids[0] != "00000000-0000-0000-0000-000000000000"
                  ) {
                    await this.sharedService
                      .getLocationName(clinicids)
                      .then((response) => {
                        this.clinicData = response;
                      });
                  }
                  responseapoinment.body.forEach((element: any) => {
                    var visit = this.visitEntryData.find(
                      (x) => x.refId == element.appointmentId,
                    );
                    if (visit) {
                      element.visitNumber = visit.code;
                      element.departmentId = this.departmentdata.find(
                        (x) => x.id == visit.departmentId,
                      )
                        ? this.departmentdata.find(
                          (x) => x.id == visit.departmentId,
                        ).displayName
                        : "";
                      element.clinicId = this.clinicData.find(
                        (x) => x.id == visit.clinicId,
                      )
                        ? this.clinicData.find((x) => x.id == visit.clinicId)
                          .displayName
                        : "";
                      element.displayVisitType = this.visitEnumdata.find(
                        (x) => x.id == visit.visitType,
                      )
                        ? this.visitEnumdata.find(
                          (x) => x.id == visit.visitType,
                        ).displayName
                        : "";
                    }
                    if (visit.visitType == "INPATIENT") {
                      var direction = this.directionData.find(
                        (x) => x.id == visit.refId,
                      );
                      if (direction) {
                        const wardinfo = this.wardData.find(
                          (x) => x.id === direction.wardId,
                        );
                        if (wardinfo) {
                          element.departmentId = wardinfo.displayName;
                        }
                        var location = "";
                        const roomInfo = this.roomData.find(
                          (x) => x.id === direction.roomId,
                        );
                        if (roomInfo && roomInfo.displayName) {
                          location = roomInfo.displayName;
                        }

                        const bedinfo = this.bedData.find(
                          (x) => x.id === direction.bedId,
                        );
                        if (bedinfo) {
                          location = " " + bedinfo.displayName;
                        }
                        element.clinicId = location;
                      }
                    }
                    var patientData = this.patientList.find(
                      (x) => x.id == element.patientId,
                    );
                    //this.sharedService.getPatientregistration(element.patientId).then((response: any) => {
                    if (patientData) {
                      var prifix = this.prefixTypeData.find(
                        (x) => x.id === patientData.patientprefixId,
                      );
                      if (prifix == undefined) {
                        var prifixname = "";
                      } else {
                        prifixname = prifix.name;
                      }
                      element.name = prifixname + " " + patientData.displayName;
                      element.firstName = patientData.patregi.firstName;
                      element.email = patientData.patientContactDetail.emailId;
                      element.gender = patientData.patregi.gender;
                      element.CrNo = patientData.code;
                      element.mobileNo =
                        patientData["patientContactDetail"].mobileNo;

                      const gandar = this.ganderdata.find(
                        (y) => y.id === patientData.patregi.gender,
                      );
                      if (gandar) {
                        element.ageCalculation =
                          this.commonMethod.CalculateAgeGender(
                            patientData.patregi.dob,
                            gandar.displayName,
                          );
                      }
                      if (
                        patientData.patientPersonalIdentificationDetails
                          .length > 0
                      ) {
                        const identificationNameFound =
                          this.identificationData.find(
                            (x) =>
                              x.id ===
                              patientData
                                .patientPersonalIdentificationDetails[0]
                                .identificationTypeId,
                          );
                        if (identificationNameFound) {
                          element.patientIdentificationName =
                            identificationNameFound.displayName;
                        }
                        if (
                          patientData.patientPersonalIdentificationDetails[0]
                            .identificationNo
                        ) {
                          element.patientIdentificationNo =
                            patientData.patientPersonalIdentificationDetails[0].identificationNo;
                        }
                        element.patientIdentification =
                          element.patientIdentificationName +
                          "-" +
                          element.patientIdentificationNo;
                      }
                    } else {
                      var walkinpatientData = this.walkinpatientData.find(
                        (x) => x.id == element.patientId,
                      );
                      if (walkinpatientData) {
                        var prifix = this.prefixTypeData.find(
                          (x) => x.id === walkinpatientData.patientprefixId,
                        );
                        if (prifix == undefined) {
                          var prifixname = "";
                        } else {
                          prifixname = prifix.name;
                        }
                        walkinpatientData.displayName =
                          walkinpatientData.firstName +
                          " " +
                          (walkinpatientData.middleName
                            ? walkinpatientData.middleName + " "
                            : "") +
                          (walkinpatientData.lastName
                            ? walkinpatientData.lastName
                            : "");
                        element.name =
                          prifixname + " " + walkinpatientData.displayName;
                        element.firstName = walkinpatientData.firstName;
                        element.email = walkinpatientData.emailId;
                        element.gender = walkinpatientData.gender;
                        element.CrNo = walkinpatientData.code;
                        element.mobileNo = walkinpatientData.mobileNo;

                        const gandar = this.ganderdata.find(
                          (y) => y.id === walkinpatientData.gender,
                        );
                        if (gandar) {
                          element.ageCalculation =
                            this.common.CalculateAgeGender(
                              walkinpatientData.dob,
                              gandar.displayName,
                            );
                        }
                      }
                    }
                    const StatusType = this.StatusTypeData.find(
                      (x) => x.id === element.statusType,
                    );
                    if (StatusType) {
                      element.statusType = StatusType.displayName;
                    }

                    if (element.visitType == "LABORATORY") {
                      const doctor = this.referralsData.find(
                        (x) => x.id == element.doctorId,
                      );

                      const preparedBy = this.employeeData.find(
                        (x) => x.id == element.invoiceBy,
                      );
                      if (doctor) element.consultantdr = doctor?.displayName;
                      if (
                        preparedBy &&
                        element.statusType !== "Pending for Invoice"
                      ) {
                        element.preparedBy = preparedBy?.displayName;
                      } else {
                        element.preparedBy = "";
                      }
                    } else {
                      const doctor = this.doctorData.find(
                        (x) => x.id == element.doctorId,
                      );
                      const referral = this.referralsData.find(
                        (x) => x.id == element.doctorId,
                      );
                      const preparedBy = this.employeeData.find(
                        (x) => x.id == element.invoiceBy,
                      );
                      if (doctor) element.consultantdr = doctor?.displayName;

                      if (
                        preparedBy &&
                        element.statusType !== "Pending for Invoice"
                      ) {
                        element.preparedBy = preparedBy?.displayName;
                      } else {
                        element.preparedBy = "";
                      }

                      if (
                        doctor &&
                        element.statusType !== "Pending for Invoice"
                      ) {
                        element.doctorName = doctor?.displayName;
                      } else if (
                        referral &&
                        element.statusType !== "Pending for Invoice"
                      ) {
                        element.consultantdr = referral.displayName;
                        element.doctorName = referral?.displayName;
                      } else {
                        element.doctorName = "";
                      }
                    }
                    // element.registrationDate = this.datepipe.transform(new Date(Date.parse(patientData.registrationDate)), this.commonMethod.inputMomentDateFormat);
                    element.cash = "Cash";
                    element.appointmentDate = this.datepipe.transform(
                      element.appointmentDate,
                      this.commonMethod.datepipeFormat,
                    );

                    if (
                      element.status == "Refund" ||
                      element.status == "Cancelled"
                    ) {
                      element.statusType =
                        element.status == "Refund"
                          ? "Refund"
                          : "Cancelled Invoice";
                    }
                    if (
                      element.status == "Partialrefund" ||
                      element.status == "Partialcancelled"
                    ) {
                      element.statusType =
                        element.status == "Partialrefund"
                          ? "Partial Refund"
                          : "Partial Cancelled Invoice";
                    }

                    if (element.patientTrackingId) {
                      element.patientTrackingName =
                        this.patientTrackingData.find(
                          (x) => x.id == element.patientTrackingId,
                        )
                          ? this.patientTrackingData.find(
                            (x) => x.id == element.patientTrackingId,
                          ).displayName
                          : "";
                    }
                    //});
                  });
                  resolve(responseapoinment);
                });
                // Below line commented to resolved multiple Api calls issue
                // this.tableComponent.refresh();
              },
              (rejected: RejectedResponse) => {
                if (rejected) {
                  SwalLoaderUtility.hideLoader();
                }
              },
            )
            .catch((reason) => {
              reject(reason);
            });
        });
    });
  }

  redirectIpdBillingDetails(row: AppointmentdetailModel) {
    this.checkpermission();
    var emloyeeId = this.commonMethod.getTokenValue("employeeId");
    this.router.navigate([
      "accounts/ipd-billing",
      row.appointmentId,
      row.patientId,
      row.CrNo,
      row.visitNumber,
      row.visitType,
      row.doctorId,
      row.facilityId,
    ]);
  }

  create() {
    this.router.navigate(["accounts/invoice/create", true]);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Alt+Shift+A: Add New Invoice
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
      return;
    }
    
    // Alt+Shift+E: Export to CSV
    if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      event.stopPropagation();
      this.ExportCSV(event);
      return;
    }

    // Alt+Shift+X: Cancel/Back
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onCancel();
      return;
    }

    // Alt+Shift+F: Focus on search/filter
    if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      event.stopPropagation();
      // Try multiple selectors to find the search input
      const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "BillingMain.CRNO",
      name: "CrNo",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "name",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.Age",
      name: "ageCalculation",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.Mo",
      name: "mobileNo",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.VisitDate",
      name: "appointmentDate",
      ////   orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.VisitNumber",
      name: "visitNumber",
      //// orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.VisitType",
      name: "displayVisitType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.Ward",
      name: "departmentId",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Location",
      name: "clinicId",
      //orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Payment.billId",
      name: "inoviceCode",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.PatientIdentification",
      name: "patientIdentification",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.OrderNumber",
      name: "orderNumber",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.PaymentMode",
      name: "paymentMode",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.Total",
      name: "total",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.OrganizationName",
      name: "organizationName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
