import { DatePipe } from "@angular/common";
import {
  Component,
  ElementRef,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { MatTableDataSource } from "@angular/material/table";
import { ActivatedRoute, Router } from "@angular/router";
import {
  NgbModal,
  NgbModalRef,
  NgbTypeahead,
} from "@ng-bootstrap/ng-bootstrap";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  CsvExportService,
  CommonMethod,
  ResourceTranslationService,
  Filter,
  TableColumn,
  PrintpreviewComponent,
  MatSelectComponent,
  GeneralNgSelectComponent,
  FormValidationService,
  QrCodeViewerModel,
} from "pck-general-components";
import { PatientinfoSearchComponent, PatientInfo } from "patient-service-app";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import {
  Printstatus,
  RequisitionsModel,
  ResultEnryModel,
  SearchModel,
  sendDetails,
} from "../../models/requisitions-model";
import { InvestigationService } from "../../services/investigation-service";
import { RequisitionsEntryService } from "../../services/requisitions-entry-service";
import { SharedService } from "../../services/shared.service";
import { InvestigationReportPrintComponent } from "./investigation-report-print/investigation-report-print.component";
import { JwtHelperService } from "@auth0/angular-jwt";
import moment from "moment";
import { DomSanitizer, SafeUrl } from "@angular/platform-browser";
import { delay } from "rxjs/operators";
import jsbarcodeModule from "jsbarcode";
const JsBarcode = (jsbarcodeModule as any).default ?? jsbarcodeModule;
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import { InvestigationReportPrint2Component } from "./investigation-report-print2/investigation-report-print2.component";

@Component({
  selector: "lab-requisitions",
  templateUrl: "./requisitions.component.html",
  styleUrls: ["./requisitions.component.scss"],
})
export class RequisitionsComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("printInvestigation", { static: true })
  printInvestigation: InvestigationReportPrintComponent;
  @ViewChild("printInvestigation2", { static: true })
  printInvestigation2: InvestigationReportPrint2Component;
  @ViewChild("preview", { static: false }) preview: PrintpreviewComponent;
  @ViewChild("hospitall") public hospitalComponent: MatSelectComponent;
  @ViewChild("visitType") public visittypen: GeneralNgSelectComponent;
  @ViewChild(NgbTypeahead, { static: true }) ngbTypeahead: NgbTypeahead;
  @Input() tableListName: string = "Requisitions-list";
  @ViewChild("patientInfoComponent", { static: true })
  public patientInfoComponent: PatientinfoSearchComponent;
  @ViewChild("previewModal", { static: true }) previewModal: ElementRef;
  patientInfo: PatientInfo = new PatientInfo();

  datasource = new MatTableDataSource<RequisitionsModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  patientId: string = "";
  doctorId: string = "";
  patientList: any;
  primaryConsultantData: CommonDropdownModel[] = [];
  visitNumberId: string;
  orderId: string;
  result: string = "";
  certified: string = "";
  priority: string = "";
  print: string = "";
  reportConfigData: any;
  labReportId: any;
  ganderdata: CommonDropdownModel[];
  @Input() tempNo: string;
  @Input() patientRegistrationformGroup: FormGroup;
  @Input() isDashboard: boolean = false;
  @Input() dashboardAppointmentChanges;
  modalReference: NgbModalRef;
  footerApplication: any;
  patientData: CommonDropdownModel[] = [];
  investigationData: CommonDropdownModel[] = [];
  departmentData: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  clinicData: CommonDropdownModel[] = [];
  precsribeByData: CommonDropdownModel[] = [];
  doctorData: CommonDropdownModel[] = [];
  userData: CommonDropdownModel[] = [];
  referralData: CommonDropdownModel[] = [];
  public filterUrl: string;
  selectedPatientId: string = "";
  selectedcode: string = "";
  selectedDoctor: string = "";
  selectedUser: string = "";
  fromdate: string = "";
  todate: string = "";
  isPagination: boolean = true;
  isVisibleColumn: boolean = true;
  investigation: any = "";
  resultTypeItem: any;
  contentdata: any;
  fileNameOfPdf: any;
  ToUserMail: string;
  htmlHeaderData: any;
  htmlFooterdata: any;
  defaultfooter: boolean = true;
  isCertified: boolean = false;
  isResultRactification: boolean = false;
  popupHeader: string = "Investigation.ResultType";
  senditem: ResultEnryModel[] = [];
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("barcodeModalContent", { static: true })
  barcodeModalContent: TemplateRef<any>;
  // @ViewChild('barcode', { static: true }) barcode: any;
  UserRights: any = "";
  barcodeDetails: any = {};
  today: Date = new Date();
  samplecollection: string = "";
  SampleReceiveAcceptanceTitle: string = "";
  routeid: string;
  item: RequisitionsModel;
  samplePatientid: string;
  jsonvalue: any;
  frmdt: any = new Date();
  todt: any = new Date();
  fid: string;
  pid: string;
  crNumber: string;
  configuarationData: any;
  timezoneData: any;
  reqstatus: string;
  clearCard: string = "";
  VisitTypeData: CommonDropdownModel[] = [];
  RequisitionStatus: CommonDropdownModel[] = [];
  itemSearch: SearchModel = new SearchModel();
  rights: boolean;
  isOutSourceReport: boolean = false;
  readRights: boolean;
  qrcodeviewer: QrCodeViewerModel;
  text: string = "Lab-POS";
  employeeData: any = [];
  crNumberdata: string = null;
  usertenantid = this.common.getTokenValue("TenantId");
  footerImage: any;
  requisitionAllStatus: any;
  invoiceMasterData: any;
  labHeader: any;
  footersignature: any;
  isAppointment: boolean = false;
  public module: string = "";
  isApiInProgress: boolean = false;
  checkSattlementsPermission: boolean = false;
  previewFileType: string = null;
  previewFile: SafeUrl = null;
  UserId: any;

  formGroup = new FormGroup({
    facilityId: new FormControl(null),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
    VisitType: new FormControl(null),
    RequisitionStatus: new FormControl(null),
    crNumberdata: new FormControl(null),
  });

  actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.CreateInvoice",
      // title: this.samplecollection = this.translationService.translate("Serviceslist.SampleCollection"),
      click: (row: any) => {
        this.createInvoice(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.createInvoice == true ||
          row.visitTypeId == "INPATIENT" ||
          row.entryForm == "INVOICE"
        ) {
          return false;
        } else {
          return true;
        }
      },
    },
    {
      icon: "edit",
      title: "Serviceslist.SampleCollection",
      click: (row: any) => {
        this.redirectToSampleCollect(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (
          row.requisitionorderEntryDtl.every(
            (item) => item.code && item.code != null && item.code != "",
          )
        ) {
          return false;
        }

        if (
          row.invoiceStatus &&
          row.invoiceStatus != null &&
          row.invoiceStatus.toLowerCase() == "cancelled"
        ) {
          return false;
        }
      },
    },
  ];

  dashboardActionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "PointOfSale.SampleReceiveAcceptance",
      click: (row: any) => {
        this.redirectToSampleReceiveAcceptance(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        let rights = false;
        if (this.UserRights && this.UserRights === "AllRights") {
          rights = true;
        }
        else if (this.UserRights && this.UserRights === "NoAnyRights") {
          rights = false;
        }
        else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
          rights = false;
        }
        return rights;
      },
    },
    {
      icon: "edit",
      title: (this.result = "PointOfSale.ResultEntry"),
      click: (row: any) => {
        this.redirectToResult(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (!row?.sendToDetail?.sendTo) {
          let rights = this.rights;
          if (this.UserRights && this.UserRights === "AllRights") {
            rights = true;
          }
          else if (this.UserRights && this.UserRights === "NoAnyRights") {
            rights = false;
          }
          else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
            rights = false;
          }
          return rights;
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "PointOfSale.OutsourceReport",
      click: (row: any) => {
        this.redirectToOutSourceResult(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row?.sendToDetail?.sendTo) {
          if (row?.sendToDetail?.isFileUploaded) return false;
          let rights = true;
          if (this.UserRights && this.UserRights === "AllRights") {
            rights = true;
          }
          else if (this.UserRights && this.UserRights === "NoAnyRights") {
            rights = false;
          }
          else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
            rights = false;
          }
          return rights;

        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "PointOfSale.Certification",
      // title: this.certified = this.translationService.translate("PointOfSale.Certification"),
      click: (row: any) => {
        if (row.result) {
          this.redirectToCertified(row);
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.result) {
          if (this.rights) {
            let rights = true;
            if (this.UserRights && this.UserRights === "AllRights") {
              rights = true;
            }
            else if (this.UserRights && this.UserRights === "NoAnyRights") {
              rights = false;
            }
            else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
              rights = false;
            }
            return rights;
          } else if (this.readRights) {

            let rights = true;
            if (this.UserRights && this.UserRights === "AllRights") {
              rights = true;
            }
            else if (this.UserRights && this.UserRights === "NoAnyRights") {
              rights = false;
            }
            else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
              rights = false;
            }
            return rights;
          } else {
            return false;
          }
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "PointOfSale.ResultRectification",

      // title: this.result = this.translationService.translate("PointOfSale.ResultRectification"),
      click: (row: any) => {
        if (row.result) {
          this.redirectToResultRectification(row);
        }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        // return row.certified;
        if (row.certified) {
          if (this.rights) {
            let rights = true;
            if (this.UserRights && this.UserRights === "AllRights") {
              rights = true;
            }
            else if (this.UserRights && this.UserRights === "NoAnyRights") {
              rights = false;
            }
            else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
              rights = false;
            }

            return rights;

          } else if (this.readRights) {
            let rights = true;
            if (this.UserRights && this.UserRights === "AllRights") {
              rights = true;
            }
            else if (this.UserRights && this.UserRights === "NoAnyRights") {
              rights = false;
            }
            else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
              rights = false;
            }

            return rights;
          } else {
            return false;
          }
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "Barcode",
      click: (row: any) => {
        this.OpenBarcodeModal(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.sampleNumber) {
          let rights = true;
          if (this.UserRights && this.UserRights === "AllRights") {
            rights = true;
          }
          else if (this.UserRights && this.UserRights === "NoAnyRights") {
            rights = false;
          }
          else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
            rights = false;
          }

          return rights;
        } else {
          return false;
        }
      },
    },
    {
      icon: "print",
      title: "Common.Print",

      // title: this.priority = this.translationService.translate("Common.Print"),
      click: async (row: any) => {
        console.log("Row Data : ", row);
        var tokenValue = this.jwtHelperService.decodeToken(
          localStorage.getItem("access_token"),
        );
        if (tokenValue) {
          this.footerImage = row.base64FooterHead;
          var permission = tokenValue.Permission;
          permission = JSON.parse(permission);
          var getfilterPermistion = permission.find(
            (x) =>
              x.Name == "Laboratory Result" || x.Name == "FD" || x.Name == "BP",
          );
          var count = parseInt(getfilterPermistion.permission);

          if (this.common.getRights(count, 16)) {
            this.mainreportviewerComponentPath = "/reportviewer/mainreport/";
            this.decodeURI(row.patientId, row.id, row.facilityId).then(
              (qrresponse) => {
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
                // console.log(url);
              },
            );
            if (row.certified) {
              //requisition print status changes -- start
              var printstatus = new Printstatus();
              printstatus.patientId = row.patientId;
              printstatus.facilityId = row.facilityId;
              printstatus.requisitionDate = row.createdAtDisplay;
              printstatus.requisitionentryId = row.id;
              printstatus.sampleNumber = row.dtlSampleNumber;
              printstatus.reqStatus = "PRINTED";

              this.requisitionsEntryService
                .sendRequisitionstatus(printstatus)
                .then((response: any) => { });
              //--end
              // this.sharedservice.getFacility(row.facilityId).then((facilityinfo) => {
              //   if(facilityinfo.base64FooterHead) {
              //     this.footerImage = this.sanitizer.bypassSecurityTrustUrl(facilityinfo.base64FooterHead);
              //     this.footerImage = this.footerImage.changingThisBreaksApplicationSecurity;
              //   } else {
              //     this.footerImage = '';
              //   }
              // });

              await this.getLabReportByfacility(row.facilityId);

              this.jsonvalue = location.origin.toString() + "/login";
              this.contentdata = undefined;
              this.defaultfooter = false;
              var date = this.datePipe.transform(
                new Date(),
                this.common.datepipeFormat,
              );
              var disDate = date.toString().replace("/", "");
              var displayDate = disDate.toString().replace("/", "");
              // // this.printInvestigation.headerData(row.facilityId, row.patientId).then((headerData) => {
              // //   this.htmlHeaderData = headerData;

              if (this.labReportId && this.labReportId == 2) {
                console.log("LABREPORT-2:", this.labReportId);
                this.printInvestigation2.doctor = row.doctorName;
                this.BindForPrint2(row.facilityId, row.patientId, row.id).then(
                  () => {
                    this.printInvestigation2
                      .printData(row)
                      .then((htmlresponse) => {
                        this.htmlHeaderData = htmlresponse[0];
                        this.contentdata = htmlresponse[1];
                        this.labHeader = htmlresponse[2];
                        // this.footersignature = htmlresponse[3];
                        this.htmltopdfstring =
                          this.applyLabPrintHtmlTopPdfTransforms(
                            this.htmlHeaderData + this.contentdata,
                          );
                        this.fileNameOfPdf =
                          row.visitNumberId != null
                            ? row.visitNumberId +
                            "-" +
                            row.name +
                            "-" +
                            displayDate
                            : "" + row.name + "-" + displayDate;
                        this.ToUserMail = row.emailId;
                        setTimeout(() => {
                          if (this.preview) {
                            var sendItem = new sendDetails();
                            this.preview
                              .convetToPDF(true, true)
                              .then((res: any) => {
                                sendItem.base64Result =
                                  this.preview.base64FileString;
                                sendItem.filename = this.preview.item.fileName;
                                sendItem.requitsitionid = row.id;
                                this.requisitionsEntryService
                                  .sendResultEntry(sendItem)
                                  .then((respone: any) => {
                                    console.log("send masaage");
                                  });
                              });
                          }
                        }, 1000);
                      });
                  },
                );
              } else {
                console.log("LABREPORT:", this.labReportId);
                this.printInvestigation.doctor = row.doctorName;

                this.BindForPrint(row.facilityId, row.patientId, row.id).then(
                  () => {
                    this.printInvestigation
                      .printData(row)
                      .then((htmlresponse) => {
                        this.htmlHeaderData = htmlresponse[0];
                        this.contentdata = htmlresponse[1];
                        this.labHeader = htmlresponse[2];
                        this.htmltopdfstring =
                          this.applyLabPrintHtmlTopPdfTransforms(
                            this.htmlHeaderData + this.contentdata,
                          );
                        this.fileNameOfPdf =
                          row.visitNumberId != null
                            ? row.visitNumberId +
                            "-" +
                            row.name +
                            "-" +
                            displayDate
                            : "" + row.name + "-" + displayDate;
                        this.ToUserMail = row.emailId;
                        setTimeout(() => {
                          if (this.preview) {
                            // this.requisitionsEntryService.getrequisitionentry(row.id).then((res: any) => {
                            //   if(res && res.base64String) {
                            //     // console.log("Downlod file In process lab Report");
                            //     // this.downlod(res.base64String, res.pdf_file);
                            //   }
                            // });
                            var sendItem = new sendDetails();
                            this.preview
                              .convetToPDF(true, true)
                              .then((res: any) => {
                                sendItem.base64Result =
                                  this.preview.base64FileString;
                                sendItem.filename = this.preview.item.fileName;
                                sendItem.requitsitionid = row.id;
                                this.requisitionsEntryService
                                  .sendResultEntry(sendItem)
                                  .then((respone: any) => {
                                    console.log("send masaage");
                                  });
                              });
                          }
                        }, 1000);
                      });
                  },
                );
              }
            } else if (row?.sendToDetail?.sendTo) {
              SwalLoaderUtility.showLoader();
              const filter = new Filter(1, 50);
              this.sharedservice
                .getfilemanagers(filter, row.patientId)
                .then((response: any) => {
                  this.getUplodedFile(response);
                })
                .catch((error) => {
                  SwalLoaderUtility.hideLoader();
                });
            }
          } else {
            this.formValidationService.showFailerToast(
              this.translationService.translate("Common.RoleRightsMsg"),
            );
          }
        }

        // if (row.certified)
        // {
        // this.jsonvalue = location.origin.toString() + '/login';
        // this.contentdata = undefined;
        // this.defaultfooter = false;
        // var date = this.datePipe.transform(new Date, this.common.datepipeFormat);
        // var disDate = date.toString().replace("/", "");
        // var displayDate = disDate.toString().replace("/", "");
        // this.printInvestigation.doctor = row.doctorName;
        // this.printInvestigation.headerData(row.facilityId, row.patientId).then((headerData) => {
        // this.htmlHeaderData = headerData;
        // });
        // this.printInvestigation.printData(row).then((htmlresponse) => {
        // this.contentdata = htmlresponse;
        // this.htmltopdfstring = this.htmlHeaderData + this.contentdata;
        // this.htmltopdfstring = this.htmltopdfstring.replace(/\x3C!--.*?-->/sg, "");
        // this.htmltopdfstring = this.htmltopdfstring.replace('class="qrcode"><img ', 'class="qrcode"><img style="height: 100px;"');
        // this.htmltopdfstring = this.htmltopdfstring.replace('max-width: 950px; ', '');
        // this.fileNameOfPdf = row.visitNumberId + "-" + row.name + "-" + displayDate;
        // this.ToUserMail = row.emailId;
        // setTimeout(() => {
        // if(this.preview) {
        // var sendItem = new sendDetails();
        // this.preview.convetToPDF(true, true).then((res: any) => {
        // sendItem.base64Result = this.preview.base64FileString;
        // sendItem.filename = this.preview.item.fileName;
        // sendItem.requitsitionid = row.id;
        // this.requisitionsEntryService.sendResultEntry(sendItem).then((respone: any) => {
        // console.log("send masaage");
        // })
        // });
        // }
        // }, 1000);
        // });
        // }
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        let rights;
        if (row?.sendToDetail?.isFileUploaded) {
          rights = true;
        } else {
          rights = row.certified;
        }

        if (this.UserRights && this.UserRights === "AllRights") {
          rights = true;
        }
        else if (this.UserRights && this.UserRights === "NoAnyRights") {
          rights = false;
        }
        else if (this.UserRights && this.UserRights === "OnlyPrintRights") {
          rights = true;
        }

        return rights;
      },
    },
  ];
  htmltopdfstring: any;
  crNamedata: CommonDropdownModel[] = [];
  mainreportviewerComponentPath: string;
  modulename: string;
  islabConfigBasic: boolean = true;
  isAddButtonEnable: boolean = true;

  private BindForPrint(
    facilityId: any,
    patientId: any,
    rowid: any,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getFacility(facilityId),
        this.printInvestigation.headerData(facilityId, patientId, rowid),
      ]).then(function (response: any) {
        if (response[0]?.base64FooterHead) {
          current.footerImage = current.sanitizer.bypassSecurityTrustUrl(
            response[0].base64FooterHead,
          );
        } else {
          current.footerImage = "";
        }
        current.htmlHeaderData = response[1];
        resolve();
      });
    });
  }
  private BindForPrint2(
    facilityId: any,
    patientId: any,
    rowid: any,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getFacility(facilityId),
        this.printInvestigation2.headerData(facilityId, patientId, rowid),
      ]).then(function (response: any) {
        if (response[0]?.base64FooterHead) {
          current.footerImage = current.sanitizer.bypassSecurityTrustUrl(
            response[0].base64FooterHead,
          );
        } else {
          current.footerImage = "";
        }
        current.htmlHeaderData = response[1];
        resolve();
      });
    });
  }

  getUplodedFile(response) {
    let itemList = response.body;
    if (itemList?.length > 0) {
      const file = itemList[0];
      const base64Data = file.imgbase64 || file?.filePath?.split("base64,")[1];
      // const base64Data = file.imgbase64 || file?.filePath;
      const fileName = file.fileName || file.name;
      this.previewFileType = this.getFileType(fileName);

      // const base64 = base64Data.includes('base64,')
      //   ? base64Data.split('base64,')[1]
      //   : base64Data;

      // const decodedHtml = decodeURIComponent(escape(window.atob(base64))); // handles unicode better
      // const html = this.sanitizer.bypassSecurityTrustHtml(decodedHtml);

      // this.contentdata = html;
      // setTimeout(() => {
      //   this.preview?.printData(base64Data, file.fileName);
      // }, 100);
      if (this.previewFileType === "pdf") {
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: "application/pdf" });
        this.previewFile = this.sanitizer.bypassSecurityTrustResourceUrl(
          URL.createObjectURL(blob),
        );
      } else if (this.previewFileType === "image") {
        this.previewFile = this.sanitizer.bypassSecurityTrustResourceUrl(
          `${base64Data}`,
        );
      } else {
        this.previewFile = this.sanitizer.bypassSecurityTrustResourceUrl(
          `data:${this.getMimeType(this.previewFileType)};base64,${base64Data}`,
        );
      }
      this.modalService.open(this.previewModal, {
        size: "lg",
        windowClass: "fullscreen",
      });
    }
    SwalLoaderUtility.hideLoader();
  }

  redirectToCertified(event) {
    this.popupHeader = "PointOfSale.Certification";
    this.openContact(this.content, event, true);
  }

  redirectToOutSourceResult(event) {
    this.popupHeader = "PointOfSale.OutsourceReport";
    this.router.navigate([
      "laboratory/labrequisitions/outsource-report/" +
      event.id +
      "/" +
      event.dtlSampleNumber,
    ]);
  }

  redirectToResult(event) {
    this.popupHeader = "PointOfSale.ResultEntry";
    this.openContact(this.content, event, false);
  }
  redirectToResultRectification(event) {
    this.popupHeader = "PointOfSale.ResultRectification";
    this.openContact(this.content, event, false, true);
  }
  redirectToSampleReceiveAcceptance(event) {
    this.popupHeader = "PointOfSale.SampleReceiveAcceptance";
    this.openContact(this.content, event, false, false, true);
  }
  constructor(
    private csvexportservice: CsvExportService,
    private router: Router,
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    private requisitionsEntryService: RequisitionsEntryService,
    private sharedservice: SharedService,
    private investigationService: InvestigationService,
    private datePipe: DatePipe,
    public sanitizer: DomSanitizer,
    public jwtHelperService: JwtHelperService,
    private formValidationService: FormValidationService,
    private commonMethod: CommonMethod,
    private route: ActivatedRoute,
  ) {
    this.isAppointment = true;
  }

  ngOnInit() {
    let labConfig = this.commonMethod.getTokenValue("LabConf");
    this.islabConfigBasic =
      labConfig && labConfig != null && labConfig == "BASIC";
    let tenantId = this.commonMethod.getTokenValue("TenantId");
    if (tenantId && tenantId != "00000000-0000-0000-0000-000000000000") {
      this.sharedservice
        .getBussinessAcctountDetailsByTenantId(tenantId)
        .then((response) => {
          if (response && response != null) {
            this.footerApplication = response.footer_applicable;
            this.isAddButtonEnable = response.oldPosAddOnOff;
          }
        });
    }

    this.route.url.subscribe((url) => {
      this.module = url[0].path;
    });

    this.UserId = this.commonMethod.getTokenValue("UserId");
    this.sharedservice.getUserRightsByUserId(this.UserId, "110", "11012").then((response) => {
      if (response) {
        if (response.read && response.add && response.update && response.delete && response.print) {
          this.UserRights = "AllRights";  // all option enable 
        }
        else if (!response.read && !response.add && !response.update && !response.delete && response.print) {
          this.UserRights = "OnlyPrintRights"; //  only print option enable 
        }
        else if (!response.read && !response.add && !response.update && !response.delete && !response.print) {
          this.UserRights = "NoAnyRights";  // all option disable
        }
        else {
          this.UserRights = ""; // Handle all other combinations
        }

        console.log("user right" + this.UserRights)
      }
    }).catch((error) => {
      console.log(error)
    });


    this.common
      .getFacilityUserRole(this.common.getTokenValue("UserId"))
      .then((response: any) => {
        this.hospitalComponent.setDataSource(response);
      });
    this.sharedservice
      .fetch_Enum_Item("VisitTypeList")
      .then((response: any) => {
        //this.VisitTypeData = response;
        this.visittypen.setDataSource(response);
      });
    this.sharedservice
      .fetch_Enum_Item("RequisitionStatus")
      .then((response: any) => {
        this.RequisitionStatus = response;
      });
    this.prepareDataSource();
    if (this.isDashboard) this.isVisibleColumn = false;
    else {
      this.isVisibleColumn = true;
    }

    if (!this.routeid) {
      this.item = new RequisitionsModel();
    }
    this.itemSearch.fromDate = new Date();
    this.itemSearch.toDate = new Date();

    var tokenValue = this.jwtHelperService.decodeToken(
      localStorage.getItem("access_token"),
    );
    if (tokenValue) {
      var permission = tokenValue.Permission;
      permission = JSON.parse(permission);
      var getfilterPermistion = permission.find(
        (x) =>
          x.Name == "Laboratory Result" || x.Name == "FD" || x.Name == "BP",
      );
      var count = parseInt(getfilterPermistion.permission);
      if (this.common.getRights(count, 64)) {
        this.rights = true;
      } else if (this.common.getRights(count, 1)) {
        this.readRights = true;
      } else {
        this.rights = false;
      }
    }

    this.item.userId = this.commonMethod.getTokenValue("UserId");
    if (this.item.userId) {
      this.sharedservice
        .getSystemSetting(this.item.userId)
        .then((response) => {
          if (response) {
            // Ensure facility default propagates to search model, form control, and initial API call.
            this.itemSearch.facilityId = response.facilityId;
            this.fid = response.facilityId;
            this.formGroup?.controls?.facilityId?.setValue?.(response.facilityId);
            if (this.hospitalComponent) {
              this.hospitalComponent.selected = response.facilityId;
            }
            this.timezone();
            // `prepareDataSource()` is called earlier; refresh once facilityId is available.
            this.tableComponent?.refresh?.();
          }
        })
        .then(() => {
          this.getLabConfig();
        });
    }
  }

  async timezone() {
    this.sharedservice
      .getApplicationConfigurationList(
        "facilityId eq " + this.itemSearch.facilityId,
        "timezoneId",
      )
      .then((res) => {
        this.configuarationData = res;

        const timeZone = res.find((x) => x.TimezoneId);
        this.sharedservice
          .getTimeZoneData(timeZone.TimezoneId)
          .then((timezone) => {
            this.timezoneData = timezone;
          });
      });
  }

  convertToTimeZone(
    utcDateTime: Date,
    offsetHours: number,
    offsetMinutes: number,
  ): Date {
    const utcTime = utcDateTime.getTime();
    const offsetMilliseconds = (offsetHours * 60 + offsetMinutes) * 60000;
    const selectedTimeZoneTime = utcTime + offsetMilliseconds;
    const dateTime = new Date(selectedTimeZoneTime);
    return dateTime;
  }

  getLabConfig() {
    let labConfig = this.commonMethod.getTokenValue("LabConf");
    if (labConfig && labConfig != null && labConfig == "BASIC") {
      this.actionColumns.splice(
        2,
        0,
        {
          icon: "edit",
          title: this.translationService.translate(
            "PointOfSale.SampleReceiveAcceptance",
          ),
          click: (row: any) => {
            this.redirectToSampleReceiveAcceptance(row);
          },
          checkActionEnabled: false,
          enabled: (row: any) => {
            return false;
          },
        },
        {
          icon: "edit",
          title: (this.result = this.translationService.translate(
            "PointOfSale.ResultEntry",
          )),
          click: (row: any) => {
            this.redirectToResult(row);
          },
          checkActionEnabled: true,
          enabled: (row: any) => {
            if (!row?.sendToDetail?.sendTo) {
              return this.rights;
            } else {
              return false;
            }
          },
        },
        {
          icon: "edit",
          title: this.translationService.translate(
            "PointOfSale.OutsourceReport",
          ),
          click: (row: any) => {
            this.redirectToOutSourceResult(row);
          },
          checkActionEnabled: true,
          enabled: (row: any) => {
            if (row?.sendToDetail?.sendTo) {
              if (row?.sendToDetail?.isFileUploaded) return false;
              return true;
            } else {
              return false;
            }
          },
        },
        {
          icon: "edit",
          title: this.translationService.translate("PointOfSale.Certification"),
          // title: this.certified = this.translationService.translate("PointOfSale.Certification"),
          click: (row: any) => {
            if (row.result) {
              this.redirectToCertified(row);
            }
          },
          checkActionEnabled: true,
          enabled: (row: any) => {
            if (row.result) {
              if (this.rights) {
                return true;
              } else if (this.readRights) {
                return true;
              } else {
                return false;
              }
            } else {
              return false;
            }
          },
        },
        {
          icon: "edit",
          title: this.translationService.translate(
            "PointOfSale.ResultRectification",
          ),

          // title: this.result = this.translationService.translate("PointOfSale.ResultRectification"),
          click: (row: any) => {
            if (row.result) {
              this.redirectToResultRectification(row);
            }
          },
          checkActionEnabled: true,
          enabled: (row: any) => {
            // return row.certified;
            if (row.certified) {
              if (this.rights) {
                return true;
              } else if (this.readRights) {
                return true;
              } else {
                return false;
              }
            } else {
              return false;
            }
          },
        },
        {
          icon: "edit",
          title: "Barcode",
          click: (row: any) => {
            this.OpenBarcodeModal(row);
          },
          checkActionEnabled: true,
          enabled: (row: any) => {
            if (row.sampleNumber) {
              return true;
            } else {
              return false;
            }
          },
        },
        {
          icon: "print",
          title: this.translationService.translate("Common.Print"),

          // title: this.priority = this.translationService.translate("Common.Print"),
          click: async (row: any) => {
            var tokenValue = this.jwtHelperService.decodeToken(
              localStorage.getItem("access_token"),
            );
            if (tokenValue) {
              this.footerImage = row.base64FooterHead;
              var permission = tokenValue.Permission;
              permission = JSON.parse(permission);
              var getfilterPermistion = permission.find(
                (x) =>
                  x.Name == "Laboratory Result" ||
                  x.Name == "FD" ||
                  x.Name == "BP",
              );
              var count = parseInt(getfilterPermistion.permission);
              if (this.common.getRights(count, 16)) {
                this.mainreportviewerComponentPath =
                  "/reportviewer/mainreport/";
                this.decodeURI(row.patientId, row.id, row.facilityId).then(
                  (qrresponse) => {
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
                    // console.log(url);
                  },
                );
                if (row.certified) {
                  //requisition print status changes -- start
                  var printstatus = new Printstatus();
                  printstatus.patientId = row.patientId;
                  printstatus.facilityId = row.facilityId;
                  printstatus.requisitionDate = row.createdAtDisplay;
                  printstatus.requisitionentryId = row.id;
                  printstatus.reqStatus = "PRINTED";
                  this.requisitionsEntryService
                    .sendRequisitionstatus(printstatus)
                    .then((response: any) => { });
                  //--end
                  // this.sharedservice.getFacility(row.facilityId).then((facilityinfo) => {
                  //   if(facilityinfo.base64FooterHead) {
                  //     this.footerImage = this.sanitizer.bypassSecurityTrustUrl(facilityinfo.base64FooterHead);
                  //     this.footerImage = this.footerImage.changingThisBreaksApplicationSecurity;
                  //   } else {
                  //     this.footerImage = '';
                  //   }
                  // });

                  await this.getLabReportByfacility(row.facilityId);

                  this.jsonvalue = location.origin.toString() + "/login";
                  this.contentdata = undefined;
                  this.defaultfooter = false;
                  var date = this.datePipe.transform(
                    new Date(),
                    this.common.datepipeFormat,
                  );
                  var disDate = date.toString().replace("/", "");
                  var displayDate = disDate.toString().replace("/", "");
                  // // this.printInvestigation.headerData(row.facilityId, row.patientId).then((headerData) => {
                  // //   this.htmlHeaderData = headerData;

                  if (this.labReportId && this.labReportId == 2) {
                    console.log("LABREPORT-2:", this.labReportId);
                    this.printInvestigation2.doctor = row.doctorName;
                    this.BindForPrint2(
                      row.facilityId,
                      row.patientId,
                      row.id,
                    ).then(() => {
                      this.printInvestigation2
                        .printData(row)
                        .then((htmlresponse) => {
                          this.htmlHeaderData = htmlresponse[0];
                          this.contentdata = htmlresponse[1];
                          this.labHeader = htmlresponse[2];
                          // this.footersignature = htmlresponse[3];
                          this.htmltopdfstring =
                            this.applyLabPrintHtmlTopPdfTransforms(
                              this.htmlHeaderData + this.contentdata,
                            );
                          this.fileNameOfPdf =
                            row.visitNumberId != null
                              ? row.visitNumberId +
                              "-" +
                              row.name +
                              "-" +
                              displayDate
                              : "" + row.name + "-" + displayDate;
                          this.ToUserMail = row.emailId;
                          setTimeout(() => {
                            if (this.preview) {
                              var sendItem = new sendDetails();
                              this.preview
                                .convetToPDF(true, true)
                                .then((res: any) => {
                                  sendItem.base64Result =
                                    this.preview.base64FileString;
                                  sendItem.filename =
                                    this.preview.item.fileName;
                                  sendItem.requitsitionid = row.id;
                                  this.requisitionsEntryService
                                    .sendResultEntry(sendItem)
                                    .then((respone: any) => {
                                      console.log("send masaage");
                                    });
                                });
                            }
                          }, 1000);
                        });
                    });
                  } else {
                    console.log("LABREPORT:", this.labReportId);
                    this.printInvestigation.doctor = row.doctorName;

                    this.BindForPrint(
                      row.facilityId,
                      row.patientId,
                      row.id,
                    ).then(() => {
                      this.printInvestigation
                        .printData(row)
                        .then((htmlresponse) => {
                          this.htmlHeaderData = htmlresponse[0];
                          this.contentdata = htmlresponse[1];
                          this.labHeader = htmlresponse[2];
                          this.htmltopdfstring =
                            this.applyLabPrintHtmlTopPdfTransforms(
                              this.htmlHeaderData + this.contentdata,
                            );
                          this.fileNameOfPdf =
                            row.visitNumberId != null
                              ? row.visitNumberId +
                              "-" +
                              row.name +
                              "-" +
                              displayDate
                              : "" + row.name + "-" + displayDate;
                          this.ToUserMail = row.emailId;
                          setTimeout(() => {
                            if (this.preview) {
                              // this.requisitionsEntryService.getrequisitionentry(row.id).then((res: any) => {
                              //   if(res && res.base64String) {
                              //     // console.log("Downlod file In process lab Report");
                              //     // this.downlod(res.base64String, res.pdf_file);
                              //   }
                              // });
                              var sendItem = new sendDetails();
                              this.preview
                                .convetToPDF(true, true)
                                .then((res: any) => {
                                  sendItem.base64Result =
                                    this.preview.base64FileString;
                                  sendItem.filename =
                                    this.preview.item.fileName;
                                  sendItem.requitsitionid = row.id;
                                  this.requisitionsEntryService
                                    .sendResultEntry(sendItem)
                                    .then((respone: any) => {
                                      console.log("send masaage");
                                    });
                                });
                            }
                          }, 1000);
                        });
                    });
                  }
                } else if (row?.sendToDetail?.sendTo) {
                  SwalLoaderUtility.showLoader();
                  const filter = new Filter(1, 50);
                  this.sharedservice
                    .getfilemanagers(filter, row.patientId)
                    .then((response: any) => {
                      this.getUplodedFile(response);
                    })
                    .catch((error) => {
                      SwalLoaderUtility.hideLoader();
                    });
                }
              } else {
                this.formValidationService.showFailerToast(
                  this.translationService.translate("Common.RoleRightsMsg"),
                );
              }
            }

            // if (row.certified)
            // {
            // this.jsonvalue = location.origin.toString() + '/login';
            // this.contentdata = undefined;
            // this.defaultfooter = false;
            // var date = this.datePipe.transform(new Date, this.common.datepipeFormat);
            // var disDate = date.toString().replace("/", "");
            // var displayDate = disDate.toString().replace("/", "");
            // this.printInvestigation.doctor = row.doctorName;
            // this.printInvestigation.headerData(row.facilityId, row.patientId).then((headerData) => {
            // this.htmlHeaderData = headerData;
            // });
            // this.printInvestigation.printData(row).then((htmlresponse) => {
            // this.contentdata = htmlresponse;
            // this.htmltopdfstring = this.htmlHeaderData + this.contentdata;
            // this.htmltopdfstring = this.htmltopdfstring.replace(/\x3C!--.*?-->/sg, "");
            // this.htmltopdfstring = this.htmltopdfstring.replace('class="qrcode"><img ', 'class="qrcode"><img style="height: 100px;"');
            // this.htmltopdfstring = this.htmltopdfstring.replace('max-width: 950px; ', '');
            // this.fileNameOfPdf = row.visitNumberId + "-" + row.name + "-" + displayDate;
            // this.ToUserMail = row.emailId;
            // setTimeout(() => {
            // if(this.preview) {
            // var sendItem = new sendDetails();
            // this.preview.convetToPDF(true, true).then((res: any) => {
            // sendItem.base64Result = this.preview.base64FileString;
            // sendItem.filename = this.preview.item.fileName;
            // sendItem.requitsitionid = row.id;
            // this.requisitionsEntryService.sendResultEntry(sendItem).then((respone: any) => {
            // console.log("send masaage");
            // })
            // });
            // }
            // }, 1000);
            // });
            // }
          },
          checkActionEnabled: true,
          enabled: (row: any) => {
            if (row?.sendToDetail?.isFileUploaded) {
              return true;
            } else {
              return row.certified;
            }
          },
        },
      );
    }
  }

  async getLabReportByfacility(facilityId: any) {
    if (facilityId) {
      this.reportConfigData =
        await this.sharedservice.getreportDataByFacility(facilityId);
      console.log("Full response:", this.reportConfigData);

      const labReport = this.reportConfigData.filter(
        (item: any) => item.reportName === "LABREPORT",
      );

      console.log("LABREPORT object:", labReport);

      if (labReport.length) {
        this.labReportId = labReport[0].reportId;
        console.log("LABREPORT-1:", this.labReportId);
      }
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

  onFacilitySelection(event) {
    this.itemSearch.facilityId = event;
  }

  clear() {
    var clearText = this.translationService.translate(
      "Common.AreYouSureYouWantToClear",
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

          this.ProcessDataMapping(filter).then(async (response: any) => {
            // Check if 'module' is set to 'dashboard' and filter by status.
            // The list endpoint can return the status either as `reqStatus`
            // or as `requisitionStatus` depending on which projection runs
            // (the row-coloring code at lines ~1517 below uses
            // `requisitionStatus`). Accept either field so a sample-collected
            // requisition is not silently filtered out of the dashboard.
            if (!this.islabConfigBasic) {
              if (this.module && this.module === "dashboard") {
                response.body = response.body
                  .filter((x: any) => {
                    const status = String(
                      x.reqStatus ?? x.requisitionStatus ?? "",
                    ).toUpperCase();
                    return status === "SAMPLECOLLECTED";
                  })
                  .flatMap((item: any) => this.groupByCode(item)); // Group by code
                console.log(response);
                console.log(response.body);
                await this.getInvestigationName(response.body);
                response.body.sort(
                  (a, b) => b.dtlSampleNumber - a.dtlSampleNumber,
                );
                if (response.body.length > 0) {
                  this.isApiInProgress = false;
                  SwalLoaderUtility.hideLoader();
                  resolve(response);
                } else {
                  this.isApiInProgress = false;
                  SwalLoaderUtility.hideLoader();
                  resolve([]);
                }
              } else {
                this.isApiInProgress = false;
                SwalLoaderUtility.hideLoader();
                resolve(response);
              }
            } else {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              resolve(response);
            }
          });
        }),
    );
  }

  private async getInvestigationName(item: any) {
    item.forEach(async (item) => {
      item.investigation = "";
      var listData = item.requisitionorderEntryDtl.map(
        (x) => x.investigationId,
      );
      await this.BindInvestigationData(listData);

      let investigationNames: string[] = [];
      listData.forEach((elementRequisitionorderEntryDtl) => {
        let investigation =
          this.investigationData.find(
            (x) => x.id === elementRequisitionorderEntryDtl,
          )?.displayName || "";
        if (investigation) {
          investigationNames.push(investigation);
        }
      });

      item.investigation = investigationNames.join(", ");
    });
  }

  // Helper function to group requisitionorderEntryDtl by 'code'
  private groupByCode(item: any) {
    const groupedByCode = {};
    // item.investigation = '';
    // var listData = item.requisitionorderEntryDtl.map(x => x.investigationId);
    // await this.BindInvestigationData(listData);
    // listData.forEach(elementRequisitionorderEntryDtl => {
    //   this.investigation = '';
    //   console.log(this.investigationData)
    //   this.investigation += this.investigationData.find(x => x.id === elementRequisitionorderEntryDtl) ? this.investigationData.find(x => x.id === elementRequisitionorderEntryDtl).displayName : "";
    //   console.log(this.investigation)
    //   item.investigation += this.investigation + ', ';
    // })

    item.requisitionorderEntryDtl.forEach((entry: any) => {
      if (entry.requisitionStatus == "PRINTED") {
        item.rowColor = "resultprinted";
      } else if (entry.requisitionStatus == "RESULTCERTIFIED") {
        item.rowColor = "resultcertified";
      } else if (entry.requisitionStatus == "RESULTENTERED") {
        item.rowColor = "resultentered";
      } else if (entry.requisitionStatus == "SAMPLERECEIVED") {
        item.rowColor = "samplereceived";
      } else if (entry.requisitionStatus == "SAMPLECOLLECTED") {
        item.rowColor = "samplecollected";
      } else {
        item.rowColor = "";
      }

      if (
        entry.requisitionStatus == "SAMPLECOLLECTED" ||
        entry.requisitionStatus == "RESULTENTERED" ||
        entry.requisitionStatus == "RESULTCERTIFIED" ||
        entry.requisitionStatus == "SAMPLERECEIVED" ||
        entry.requisitionStatus == "SAMPLEACCEPTED" ||
        entry.requisitionStatus == "SAMPLEREJECTED" ||
        entry.requisitionStatus == "PRINTED"
      ) {
        const code = entry.code;

        if (!groupedByCode[code]) {
          // Create a new object for each unique code
          item.dtlSampleNumber = code;
          groupedByCode[code] = {
            ...item, // Copy all properties of the original item
            requisitionorderEntryDtl: [], // Initialize an empty array for requisitionorderEntryDtl
          };
        }
        // Add entry to the array of the corresponding code group
        groupedByCode[code].requisitionorderEntryDtl.push(entry);
      }
    });

    // Return as an array of separated objects by code
    // console.log(groupedByCode);
    // console.log(Object.values(groupedByCode));
    return Object.values(groupedByCode);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey) {
      switch (event.key.toUpperCase()) {
        case 'S':
          event.preventDefault();
          this.searchAdmission(this.itemSearch);
          break;
        case 'A':
          event.preventDefault();
          this.create();
          break;
        case 'E':
          event.preventDefault();
          this.ExportCSV(event);
          break;
        case 'X':
          event.preventDefault();
          this.clear();
          break;
      }
    }
  }

  ExportCSV(event: any) {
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

  private async BindInvestigationData(invIds: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationData(invIds),
      ]).then(function (response: any) {
        current.investigationData = response[0];
        resolve();
      });
    });
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedcode;
      // ? this.selectedCodeId
      // : this.selectedNameId;
      filter.orderBy = "createdAt";
      filter.direction = "desc";

      // Example condition — replace with your actual logic
      let apiCall: Promise<any>;
      if (this.module && this.module === "dashboard") {
        apiCall = this.requisitionsEntryService.getrequisitionentrydtlfilter(
          filter,
          selectedId,
          this.itemSearch.facilityId || this.fid,
          this.frmdt,
          this.todt,
          this.reqstatus,
          this.pid,
          this.selectedDoctor,
          this.selectedUser,
        );
      } else {
        apiCall = this.requisitionsEntryService.getrequisitionentryfilter(
          filter,
          selectedId,
          this.itemSearch.facilityId || this.fid,
          this.frmdt,
          this.todt,
          this.reqstatus,
          this.pid,
          this.selectedDoctor,
          this.selectedUser,
        );
      }

      apiCall.then((response: any) => {
        var reqEntryList = response.body.map((x) => x.requisitionorderEntryDtl);
        var invs = reqEntryList.map((x) => x.investigationId);
        var pateintIds = response.body.map((x) => x.patientId);
        var requisitionIds = response.body.map((x) => x.id);
        let appointmentIds = response.body.map((x) => x.appointmentId);
        let visitNumberIds = response.body.map((x) => x.visitNumberId);
        this.BindMasterData(
          pateintIds,
          requisitionIds,
          appointmentIds,
          visitNumberIds,
        )
          .then(async () => {
            // response.body.forEach((element: RequisitionsModel) => {
            for (let index = 0; index < response.body.length; index++) {
              let element = response.body[index];
              const patientName = this.patientList.find(
                (x) => x.id === element.patientId,
              );

              if (patientName) {
                element.name = patientName.displayName;
                element.code = patientName.code;
                const genderId = this.ganderdata.find(
                  (x) => x.id === patientName.gender,
                );
                if (genderId.id == "MALE") {
                  element.gender = "M";
                } else {
                  element.gender = "F";
                }
                if (patientName.dob) {
                  element.AgeCalculate = this.common.CalculateAgeGender(
                    patientName.dob,
                    element.gender,
                  );
                }
              }
              element.investigation = "";
              var listData = element.requisitionorderEntryDtl.map(
                (x) => x.investigationId,
              );
              await this.BindInvestigationData(listData);
              listData.forEach((elementRequisitionorderEntryDtl) => {
                this.investigation = "";
                this.investigation += this.investigationData.find(
                  (x) => x.id === elementRequisitionorderEntryDtl,
                )
                  ? this.investigationData.find(
                    (x) => x.id === elementRequisitionorderEntryDtl,
                  ).displayName
                  : "";
                element.investigation += this.investigation + ", ";
              });
              element.investigation = element.investigation.trim().slice(0, -1);
              // this.BindInvestigationData(listData)
              //   .then(() => {
              //     listData.forEach(elementRequisitionorderEntryDtl => {
              //       this.investigation = '';
              //       this.investigation += this.investigationData.find(x => x.id === elementRequisitionorderEntryDtl) ? this.investigationData.find(x => x.id === elementRequisitionorderEntryDtl).displayName : "";
              //       element.investigation += this.investigation + ', ';
              //     })
              //     element.investigation = element.investigation.trim().slice(0, -1);
              //   });
              //element.investigation = element.investigation.trim().slice(0, -1);
              const Doctor = this.precsribeByData.find(
                (x) => x.id === element.doctorId,
              );
              if (Doctor) {
                if (Doctor.displayName) element.doctorName = Doctor.displayName;
                else element.doctorName = Doctor.name;
              } else {
                element.doctorName = "";
              }

              const preparedBy = this.userData.find(
                (x) => x.id === element.createdBy,
              );
              if (preparedBy) {
                if (preparedBy.displayName)
                  element.preparedBy = preparedBy.displayName;
                else element.preparedBy = preparedBy.name;
              } else {
                element.preparedBy = "";
              }

              const facility = this.facilityData.find(
                (x) => x.id === element.facilityId,
              );
              if (facility) {
                if (facility.displayName)
                  element.facilityName = facility.displayName;
                else element.facilityName = facility.name;
              } else {
                element.facilityName = "";
              }
              if (
                element.departmentId != "00000000-0000-0000-0000-000000000000"
              ) {
                const department = this.departmentData.find(
                  (x) => x.id === element.departmentId,
                );
                if (department) {
                  if (department.displayName)
                    element.departmentName = department.displayName;
                  else element.departmentName = department.name;
                } else {
                  element.departmentName = "";
                }
              }
              if (element.clinicId != "00000000-0000-0000-0000-000000000000") {
                const clinic = this.clinicData.find(
                  (x) => x.id === element.clinicId,
                );
                if (clinic) {
                  if (clinic.displayName)
                    element.clinicName = clinic.displayName;
                  else element.clinicName = clinic.name;
                } else {
                  element.clinicName = "";
                }
              }

              if (element.quickReport) element.priorityText = "E";
              else element.priorityText = "R";

              element.createdAtDisplay = element.createdAt;
              // element.requisitionEntryDate = moment(element.requisitionEntryDate).utc(true);
              // element.requisitionEntryDate = this.datePipe.transform(new Date(element.requisitionEntryDate), this.common.dateTimepipeFormat);

              const offset = this.timezoneData?.value?.split(":");
              const utcDateTime = new Date(element.requisitionEntryDate);
              const offsetHours = offset[0];
              const offsetMinutes = offset[1];
              const selectedTimeZoneDateTime = this.convertToTimeZone(
                utcDateTime,
                parseInt(offsetHours),
                parseInt(offsetMinutes),
              );
              const formattedDateTime = this.datePipe.transform(
                selectedTimeZoneDateTime,
                this.common.dateTimepipeFormat,
              );

              element.requisitionEntryDate = formattedDateTime;

              // element.requisitionEntryDate = this.datePipe.transform(new Date(element.requisitionEntryDate), this.common.dateTimepipeFormat);

              if (element.collectionDatetime != "0001-01-01T00:00:00") {
                try {
                  var datatest = moment(element.collectionDatetime).format();
                  element.displayCollectionDatetime = this.datePipe.transform(
                    element.collectionDatetime,
                    this.common.dateTimepipeFormat,
                  );
                } catch (error) {
                  element.displayCollectionDatetime = '';
                }
              }

              if (element.sampleCollectionDate != "0001-01-01T00:00:00") {
                try {
                  const offset2 = this.timezoneData?.value?.split(":");
                  const utcDateTime2 = new Date(element.sampleCollectionDate);
                  const offsetHours2 = offset2[0];
                  const offsetMinutes2 = offset2[1];
                  const selectedTimeZoneDateTime2 = this.convertToTimeZone(
                    utcDateTime2,
                    parseInt(offsetHours2),
                    parseInt(offsetMinutes2),
                  );
                  const formattedSampleCollectionDateTime = this.datePipe.transform(
                    selectedTimeZoneDateTime2,
                    this.common.dateTimepipeFormat,
                  );

                  element.sampleCollectionDate = formattedSampleCollectionDateTime;
                } catch (error) {
                  element.sampleCollectionDate = '';
                }
              }
              else {
                element.sampleCollectionDate = '';
              }


              const resultprinted = this.requisitionAllStatus.find(
                (x) =>
                  x.requisitionentryId === element.id &&
                  x.reqStatus == "PRINTED",
              );
              const resultcertify = this.requisitionAllStatus.find(
                (x) =>
                  x.requisitionentryId === element.id &&
                  x.reqStatus == "RESULTCERTIFIED",
              );
              const resultentered = this.requisitionAllStatus.find(
                (x) =>
                  x.requisitionentryId === element.id &&
                  x.reqStatus == "RESULTENTERED",
              );
              const sampleaccepted = this.requisitionAllStatus.find(
                (x) =>
                  x.requisitionentryId === element.id &&
                  x.reqStatus == "SAMPLEACCEPTED",
              );
              const samplecollected = this.requisitionAllStatus.find(
                (x) =>
                  x.requisitionentryId === element.id &&
                  x.reqStatus == "SAMPLECOLLECTED",
              );

              if (resultprinted) {
                element.rowColor = "resultprinted";
              } else if (resultcertify) {
                element.rowColor = "resultcertified";
              } else if (resultentered) {
                element.rowColor = "resultentered";
              } else if (sampleaccepted) {
                element.rowColor = "samplereceived";
              } else if (samplecollected) {
                element.rowColor = "samplecollected";
              } else {
                element.rowColor = "";
              }

              element.reqStatus = element.requisitionorderEntryDtl.some(
                (item) =>
                  item.requisitionStatus != null &&
                  (item.requisitionStatus == "SAMPLECOLLECTED" ||
                    item.requisitionStatus == "RESULTENTERED" ||
                    item.requisitionStatus == "RESULTCERTIFIED" ||
                    item.requisitionStatus == "SAMPLERECEIVED" ||
                    item.requisitionStatus == "SAMPLEACCEPTED" ||
                    item.requisitionStatus == "SAMPLEREJECTED" ||
                    item.requisitionStatus == "PRINTED"),
              )
                ? "SAMPLECOLLECTED"
                : "";
              // });
            }
            resolve(response);
          })
          .catch((reason) => {
            reject(reason);
          });
      });
    });
  }

  private BindMasterData(
    pateintIds: string[],
    requisitionIds: any,
    appointmentIds: string[],
    visitNumberIds: string[],
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      var topheader: any;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPatientListDistinct(pateintIds),
        this.sharedservice.geConsultingDoctorList(),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
        this.sharedservice.getDepartmentList("", ""),
        this.sharedservice.getFacilityList("", ""),
        this.sharedservice.getClinicList("", ""),
        this.sharedservice.getReferralss("", ""),
        this.sharedservice.getdoctorlist(),
        this.sharedservice.getRequisitionStatus(requisitionIds, topheader),
        this.sharedservice.getuserlist(),
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.primaryConsultantData = response[1];
        current.ganderdata = response[2];
        current.departmentData = response[3].value;
        current.facilityData = response[4].value;
        current.clinicData = response[5].value;
        current.referralData = response[6].value;
        current.doctorData = response[7];
        current.precsribeByData = current.referralData.concat(
          current.doctorData,
        );
        if (response[8]) {
          current.requisitionAllStatus = response[8].value;
        }
        current.userData = response[9];
        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "name") {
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

  public infodetailColumns: TableColumn[] = [
    {
      label: "LabRequisitions.Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.VisitType",
      name: "visitTypeId",
      orderBy: "visitTypeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.patientName",
      name: "name",
      orderBy: "patientId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AppointmentList.AgeGender",
      name: "AgeCalculate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "LabReport.Investigation",
      name: "investigation",
      orderBy: "investigation",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PointOfSale.RequestedOn",
      name: "createdAt",
      orderBy: "doctorId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PointOfSale.PrescribedBy",
      name: "doctorName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PointOfSale.Result",
      name: "result",
      orderBy: "result",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PointOfSale.Certified",
      name: "certified",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "LabReport.CollectionDateTime",
      name: "displayCollectionDatetime",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "PointOfSale.Priority",
      name: "priorityText",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  create() {
    this.router.navigate(["laboratory/labrequisitions/create"]);
  }

  ChildComponentRefresh() {
    this.tableComponent.refresh();
  }

  public openContact(
    content,
    event?,
    isCertified?: boolean,
    isResultRactification?: boolean,
    isReceiveAcceptance?: boolean,
  ) {
    if (this.islabConfigBasic) {
      if (isCertified) {
        if (event.id) {
          this.router.navigate([
            "laboratory/labrequisitions/certification/edit/" +
            event.id +
            "/" +
            event.sampleNumber,
          ]);
        }
      } else {
        if (isReceiveAcceptance) {
          this.router.navigate([
            "laboratory/labrequisitions/receive-acceptance/edit/" + event.id,
          ]);
        } else if (event.id && isResultRactification) {
          this.router.navigate([
            "laboratory/labrequisitions/result-rectification/edit/" +
            event.id +
            "/" +
            event.sampleNumber,
          ]);
        } else {
          this.router.navigate([
            "laboratory/labrequisitions/result-entry/edit/" +
            event.id +
            "/" +
            event.sampleNumber,
          ]);
        }
      }
    } else {
      if (isCertified) {
        if (event.id) {
          this.router.navigate([
            "laboratory/labrequisitions/certification/edit/" +
            event.id +
            "/" +
            event.dtlSampleNumber,
          ]);
        }
      } else {
        if (isReceiveAcceptance) {
          this.router.navigate([
            "laboratory/labrequisitions/receive-acceptance/edit/" +
            event.id +
            "/" +
            event.dtlSampleNumber,
          ]);
        } else if (event.id && isResultRactification) {
          this.router.navigate([
            "laboratory/labrequisitions/result-rectification/edit/" +
            event.id +
            "/" +
            event.dtlSampleNumber,
          ]);
        } else {
          this.router.navigate([
            "laboratory/labrequisitions/result-entry/edit/" +
            event.id +
            "/" +
            event.dtlSampleNumber,
          ]);
        }
      }
    }

    ////this.resultTypeItem = event;
    this.requisitionsEntryService.itemlabresultentry = event;
    this.isCertified = isCertified;
    this.isResultRactification = isResultRactification;
    // this.modalReference = this.modalService.open(content, {
    //   size: "xl",
    // });
    // this.modalReference.result.then(() => { console.log('When user closes'); this.resultTypeItem = [] }, () => {
    // });
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.modalReference.dismiss();
  }
  onBackClick(event) {
    this.modalReference.dismiss();
    this.tableComponent.refresh();
  }

  redirectToSampleCollect(row: RequisitionsModel) {
    this.routeid = row.id;
    this.item = row;
    this.samplePatientid = row.patientId;
    this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom",
    );
    this.modalReference.result.then(
      () => { },
      (resolve) => { },
    );
  }
  OnModalContentClose() {
    if (this.barcodeDetails) {
      this.barcodeDetails = {};
    }
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  /**
   * Print using a fixed-size PDF (2in × 1.5in), so browser default A4/Letter does not affect output.
   */
  async printBarcode() {
    const containerEl = document.getElementById("barcode-container");
    const stickerEl = containerEl?.querySelector(".barcodeDiv") as HTMLElement;
    if (!stickerEl) {
      this.OnModalContentClose();
      return;
    }

    try {
      // Capture only the sticker box (2in x 1.5in), not the full modal/container.
      const canvas = await html2canvas(stickerEl, {
        backgroundColor: "#ffffff",
        scale: 3,
        useCORS: true,
        logging: false,
      });

      const imageData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "in",
        format: [2, 1.5],
        compress: true,
      });

      pdf.addImage(imageData, "PNG", 0, 0, 2, 1.5, undefined, "FAST");
      pdf.autoPrint();

      const blobUrl = String(pdf.output("bloburl"));
      const printWindow = window.open(blobUrl, "_blank");
      if (!printWindow) {
        pdf.save("barcode_sticker.pdf");
      }
    } catch (error) {
      console.error("Barcode print failed", error);
    }

    this.OnModalContentClose();
  }

  OpenBarcodeModal(row) {
    this.barcodeDetails = row;
    console.log(this.barcodeDetails);
    console.log(this.barcodeDetails.requisitionorderEntryDtl);
    this.modalReference = this.common.OpenNgbModal(
      this.barcodeModalContent,
      false,
      true,
      null,
      "sm",
      "modal-fullscreen appointment-custom",
    );
    this.showBarcode(row);
    this.modalReference.result.then(
      () => { },
      (resolve) => { },
    );
  }

  showBarcode(row) {
    // Tight margins: JsBarcode default margin is 10px on all sides (large empty bands inside the SVG).
    // Keep bar module width/height suitable for scanners; label fits ~2" × 1.5" at 96dpi when printed.
    const code39Options = {
      format: "CODE39",
      displayValue: true,
      fontSize: 8,
      font: "Arial Black",
      margin: 0,
      textMargin: 0,
      width: 2.0,
      height: 78,
    };
    if (this.islabConfigBasic) {
      JsBarcode(document.getElementById("barcode"), row.sampleNumber, code39Options);
    } else {
      JsBarcode(document.getElementById("barcode"), row.dtlSampleNumber, code39Options);
    }
  }

  send(row: any): Promise<any> {
    return new Promise((resolve, reject) => {
      this.requisitionsEntryService
        .sendResultEntry(row)
        .then((respone: any) => {
          console.log("send masaage");
          resolve(respone);
        });
    });
  }

  visitTypeChangeHandler(field: any) {
    this.itemSearch.visitType = field;
  }

  requisitionStatusChangeHandler(field: any) {
    if (field) {
      this.itemSearch.requisitionStatus = field;
    } else {
      this.itemSearch.requisitionStatus = "";
      this.reqstatus = "";
    }
  }

  CallBackPatientInfo(event) {
    //this.patientId = event.patientId;
  }

  clearSelection(args) {
    if (args === "clearCard") {
      this.patientInfo = new PatientInfo();
    }
  }

  decodeURI(patientId, requisitionId, facilityId): Promise<any> {
    return new Promise((resolve, reject) => {
      this.modulename = "lab";
      // var reportId = patientId + ";" + requisitionId + ";" + facilityId;
      var reportId = requisitionId;
      this.qrcodeviewer = new QrCodeViewerModel();
      this.sharedservice
        .getEncodeDatareportdata(
          this.modulename,
          reportId,
          this.usertenantid,
          "false",
        )
        .then((reportresponse) => {
          this.qrcodeviewer = reportresponse;
          resolve(this.qrcodeviewer);
        });
    });
  }

  jsEncode(param: string) {
    return encodeURIComponent(param);
  }

  jsDecode(param: string) {
    return decodeURIComponent(this.jsEncode(param));
  }

  downlod(base64String, fileName) {
    if (base64String && fileName) {
      const source = base64String;
      const link = document.createElement("a");
      link.href = source;
      link.download = fileName;
      link.click();
      console.log("Downlod file successfully");
    }
  }

  createInvoice(row: RequisitionsModel) {
    this.router.navigate([
      "laboratory/labrequisitions/edit",
      row.id,
      row.entryForm,
    ]);
  }

  createInvoiceForLab() {
    var tokenPermission = this.commonMethod.getTokenValue("Permission");
    if (tokenPermission) {
      var permission = JSON.parse(tokenPermission);
      var getfilterPermistion = permission.find(
        (x) => x.Name == "CB" || x.Name == "Billing & Sattlements",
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
    if (this.checkSattlementsPermission == true) {
      this.router.navigate(["/accounts/invoice/create", "laboratory", true]);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.BillNotAllowed"),
      );
    }

    return;
  }

  closeModal() {
    this.modalService.dismissAll();
  }

  getFileType(fileName: string): string {
    const ext = fileName.split(".").pop()?.toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "bmp"].includes(ext)) return "image";
    if (ext === "pdf") return "pdf";
    if (["doc", "docx"].includes(ext)) return "doc";
    if (["xls", "xlsx"].includes(ext)) return "excel";
    return "other";
  }

  getMimeType(fileType: string): string {
    const mimeTypes = {
      image: "image/jpeg",
      pdf: "application/pdf",
      doc: "application/msword",
      excel: "application/vnd.ms-excel",
    };
    return mimeTypes[fileType] || "application/octet-stream";
  }

  /** Same as deposit: skip imgs that already set object-fit (embedded facility footer). */
  private applyLabPrintHtmlTopPdfTransforms(html: string): string {
    let s = html.replace(/\x3C!--.*?-->/gs, "");
    s = s.replace(/<img /g, (match: string, offset: number, full: string) => {
      const slice = full.substring(offset, offset + 500);
      if (
        slice.indexOf("object-fit: contain") >= 0 ||
        slice.indexOf("object-fit: fill") >= 0
      ) {
        return match;
      }
      return '<img style="height: 100px;" ';
    });
    s = s.replace("max-width: 950px; ", "");
    return s;
  }
}
