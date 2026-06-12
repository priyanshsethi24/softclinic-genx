import { DatePipe } from "@angular/common";
import {
  Component,
  HostListener,
  ElementRef,
  EventEmitter,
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
import { HttpResponse } from '@angular/common/http';

const moment = momentImported;
@Component({
  selector: 'acc-refund-list',
  templateUrl: './refund-list.component.html',
  styleUrls: ['./refund-list.component.scss']
})
export class RefundListComponent implements OnInit {
  @ViewChild("FacilityName", { static: false })
  public FacilityNameComponent: MatSelectComponent;
  @Input() tableListName: string = "Refund-list";
  @ViewChild("content", { static: true }) content: ElementRef;
  item: BillingModel = new BillingModel();
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("cmnbill", { static: true }) cmnbill: CmnBillingFieldComponent;
  @ViewChild("printinvoiceorder", { static: true })
  printinvoiceorder: InvoicePrintComponent;

  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;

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

  ngOnInit() {
    this.item.fromDate = new Date();
    this.item.toDate = new Date();

    // Initialize formatted dates
    this.frmdt = this.datepipe.transform(new Date(), 'yyyy-MM-dd');
    this.todt = this.datepipe.transform(new Date(), 'yyyy-MM-dd');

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

    this.billingService.fetch_Enum("StatusType").then((response: any) => {
      this.StatusTypeData = response;
    });

    this.sharedService.getprefix("", "").then((response: any) => {
      this.prefixTypeData = response.value;
    });

    this.sharedService.getDepartmentList("", "").then((response: any) => {
      this.departmentdata = response.value;
    });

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
    this.IsSelectedFilters = !this.IsSelectedFilters;
    if (this.IsSelectedFilters == true) {
      this.cmnbill.getFacility().then((data) => {
        this.cmnbill.getStore().then((data1) => {
          this.tableComponent.refresh();
        });
      });
    }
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

  onselectpatient(event) {
    this.item.patientName = event.item.name;
    this.item.patientId = event.item.id;
  }

  selectChangeHandler(event) {
    this.item.facilityId = event;
  }

  visitTypeChangeHandler(event: any) {
    this.item.visitType = event;
  }

  statusTypeChangeHandler(event: any) {
    this.item.statusType = event;
  }

  searchAppointment(event) {
    this.submitted = true;
    this.frmdt = this.datepipe.transform(new Date(event.fromDate), 'yyyy-MM-dd');
    this.todt = this.datepipe.transform(new Date(event.toDate), 'yyyy-MM-dd');
    this.item.fromDate = event.fromDate;
    this.item.toDate = event.toDate;
    this.fid = event.facilityId;
    this.pid = this.item2.patientId ? this.item2.patientId : "";
    this.visittyp = event.visitType;
    this.ststyp = event.statusType;
    this.doctorId = event.preparedby;
    this.doctorId = event.consultentdoctorname;
    this.item.orderNumber = event.orderNumber;
    this.selectedFacility = this.fid;
    this.tableComponent.refresh();
  }

  CallBackPatientInfo(event) {
    this.item2 = event;
  }

  selectedfacilityid(event) {
    this.fid = event;
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "patientName") {
      if (selectedColumn) this.pid = selectedColumn.id;
      else this.pid = "";
    }
    if (event.columnName === "mobile") {
      // if (selectedColumn) this.mobileNo = selectedColumn.id;
      // else this.mobileNo = "";
      if (selectedColumn) this.pid = selectedColumn.id;
      else this.pid = "";
    }
    this.tableComponent.refresh();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "print",
      title: "Common.Print",
      checkActionEnabled: false,
      enabled: (row: any) => true,
      click: (row: any) => {
        SwalLoaderUtility.showLoader();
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
                  SwalLoaderUtility.hideLoader();
                });
            } else {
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
                    SwalLoaderUtility.hideLoader();
                  });
              } else {
                this.printinvoiceorder
                  .invoiceData(row.invoiceId, "A4", "PREVIEW", "")
                  .then((htmlresponse) => {
                    this.contentdata = htmlresponse.uiBodyHtml;
                    this.pdfSrc =
                      "data:text/html;base64," + htmlresponse.base64String;
                    this.fileNameOfPdf =
                      row.billNo +
                      "-" +
                      row.patientName +
                      "-" +
                      displayDate;
                    this.ToUserMail = row.emailId;
                    SwalLoaderUtility.hideLoader();
                    var myInterval = setInterval(() => {
                      this.getHtmlString();
                    }, 1000);
                    setTimeout(() => {
                      clearInterval(myInterval);
                    }, 5000);
                  });
              }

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
                    row.billNo +
                    "-" +
                    row.patientName +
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

    }
  ];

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

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          this.billingService
            .getRefundList(filter,
              this.selectedFacility || '',
              this.frmdt,
              this.todt,
              this.visittyp,
              this.doctorId,
              this.item.orderNumber,
              this.pid,
              this.mobileNo)
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(
                this.transformVehicleData.bind(this)
              );
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              resolve(updatedResponse);
            })
            .catch((error) => {
              console.error('API Error:', error);
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(error);
            });
        })
    );
  }

  transformVehicleData(refund: any) {
    return {
      ...refund,
      // assetTypeId: this.getStaticMasterNameById(asset.assetTypeId, "assetType"),
      ageCalculation: this.commonMethod.CalculateAgeGender(
        refund?.dob,
        refund?.gender,
      ),
      invoiceDate: refund.invoiceDate
        ? new Date(refund.invoiceDate).toLocaleDateString('en-GB')
        : "",
      refundDate: refund.refundDate
        ? new Date(refund.refundDate).toLocaleDateString('en-GB')
        : "",
    };
  }

  private ProcessDataMapping(filter: Filter): Promise<any> {
    return new Promise((resolve, reject) => {
      this.billingService
        .getRefundList(filter,
          this.selectedFacility || '',
          this.frmdt,
          this.todt,
          this.visittyp,
          this.doctorId,
          this.item.orderNumber,
          this.pid,
          this.mobileNo)
        .then((response: HttpResponse<any>) => {
          const transformedData = response.body.map(
            this.transformVehicleData.bind(this)
          );
          const updatedResponse = {
            ...response,
            body: transformedData,
          };
          SwalLoaderUtility.hideLoader();
          resolve(updatedResponse);
        })
        .catch((error) => {
          console.error('API Error:', error);
          SwalLoaderUtility.hideLoader();
          reject(error);
        });
      // resolve({ body: [] });
    });
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body,
        '',
        'Refund'
      );
    });
  }

  onCloseprintpreviewClick(event: any) {
    this.pdfSrc = null;
    SwalLoaderUtility.hideLoader();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyE') {
      event.preventDefault();
      this.ExportCSV(event);
    }
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Refund.CRNO",
      name: "crNumber",
      orderBy: "crNumber",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.RefundDate",
      name: "refundDate",
      orderBy: "refundDate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.PatientName",
      name: "patientName",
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
      name: "status",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.Mo",
      name: "mobile",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "BillingMain.VisitDate",
      name: "invoiceDate",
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
      name: "visitType",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Invoice.totalamount",
      name: "totalInvoiceAmount",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Settlement.RefundAmount",
      name: "totalPayableAmount",
      //orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Payment.billId",
      name: "billNo",
      // orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    // {
    //   label: "AppointmentList.PatientIdentification",
    //   name: "patientIdentification",
    //   ////orderBy: "code",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },
    {
      label: "Common.OrderNumber",
      name: "orderNumber",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.ConsultantName",
      name: "consultantName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "mainBilling.Properblity",
      name: "preparedByName",
      ////orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];
}
