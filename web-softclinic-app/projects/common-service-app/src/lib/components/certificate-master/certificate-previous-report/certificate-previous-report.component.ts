import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { CertificatemasterService } from "../../../services/certificatemaster-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { MatDialog } from "@angular/material/dialog";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { Router } from "@angular/router";
import { FormGroup } from "@angular/forms";
import { SharedService } from "../../../services/shared.service";
import { DatePipe } from "@angular/common";
import * as html2pdf from "html2pdf.js";
import { DomSanitizer } from "@angular/platform-browser";

@Component({
  selector: "cmn-certificate-previous-report",
  templateUrl: "./certificate-previous-report.component.html",
  styleUrls: ["./certificate-previous-report.component.css"],
})
export class CertificatePreviousReportComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Certificate-Previous-Report-list";
  isApiInProgress: boolean = false;
  modalReference: NgbModalRef;
  showModal: boolean;
  facilityImage: any;
  footerImage: any;
  currentdate: any;
  facilityAddress: string;
  countryList: CommonDropdownModel[] = [];
  statList: CommonDropdownModel[] = [];
  cityList: CommonDropdownModel[] = [];
  response: any;
  item: any = [];
  @ViewChild("editor", { static: false }) editor: any;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  facilityPrintRecord: any;
  formGroup = new FormGroup({});
  config: AngularEditorConfig = {
    editable: false,
    spellcheck: true,
    height: "15rem",
    minHeight: "5rem",
    placeholder: "Enter text here...",
    translate: "no",
    toolbarHiddenButtons: [["insertImage", "insertVideo"]],
  };
  printType: "print" | "download" | "email" = "print";
  letterType: "letterhead" | "plain" = "plain";
  multiReport: boolean = false;
  showPreview: boolean = false;

  constructor(
    public certificateReportService: CertificatemasterService,
    public dialog: MatDialog,
    public router: Router,
    public sharedservice: SharedService,
    public datepipe: DatePipe,
    public commonMethod: CommonMethod,
    public sanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
    this.item.userId = this.commonMethod.getTokenValue("UserId");
    if (this.item.userId) {
      this.sharedservice.getSystemSetting(this.item.userId).then((response) => {
        if (response) {
          this.response = response;
          console.log("System Setting:", this.response);
          this.onselectFacilityId();
        }
      });
    }
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;

          SwalLoaderUtility.showLoader();

          try {
            const selectedId = this.selectedCodeId
              ? this.selectedCodeId
              : this.selectedNameId;
            const response: any =
              await this.certificateReportService.getCertificateReports(
                filter,
                selectedId
              );
            const certificateReportsResponse = response.body;

            // 1. Unique patient IDs
            const patientIds = certificateReportsResponse.map(
              (item: any) => item.patientId
            );
            const uniquePatientIds = Array.from(
              new Set(patientIds)
            ) as string[];

            // 2. Get patient names
            const patientListResponse =
              await this.sharedservice.getPatientListDist(uniquePatientIds);

            certificateReportsResponse.forEach((report: any) => {
              const matchedPatient = patientListResponse.find(
                (p: any) => p.id === report.patientId
              );
              report.name = matchedPatient
                ? matchedPatient.displayName
                : "Unknown";

              report.createdAt = this.datepipe.transform(
                new Date(Date.parse(report.createdAt)),
                this.commonMethod.datepipeFormat
              );
            });

            SwalLoaderUtility.hideLoader();
            this.isApiInProgress = false;
            resolve(certificateReportsResponse);
          } catch (error) {
            SwalLoaderUtility.hideLoader();
            this.isApiInProgress = false;
            reject(error);
          }
        })
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.Preview",
      click: (row: any) => {
        console.log(row);

        this.redirectToPreview(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToPreview(row) {
    row.templateEditor = row.templateEditor
      ?.replace(/<p[^>]*>/g, "<div>")
      ?.replace(/<\/p>/g, "</div>")
      ?.replace(/<br\s*\/?>/g, "");

    this.item = row;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  onBackClick() {
    this.backToList();
  }

  backToList() {
    this.router.navigate(["generalmaster/certificatereport"]);
  }

  printTemplate() {
    if (!this.item.templateEditor) {
      return;
    }
    this.showPreview = true;
  }

  closePreview() {
    this.showPreview = false;
  }

  handlePrint() {
    switch (this.printType) {
      case "print":
        this.printNow();
        break;
      case "download":
        this.downloadPDF();
        break;
    }
  }

  printNow() {
    const content = document.getElementById("printContent");
    if (!content) return;

    const win = window.open("", "_blank", "width=1024,height=800");
    win?.document.write(`
        <html>
          <head>
            <title>Print Certificate</title>
            <style>
             * {
              margin: 0 !important;
              padding: 0 !important;
              line-height: 1.2 !important;
              font-family: Arial, sans-serif;
            }
  
              body { font-family: Arial, sans-serif; margin: 30px;padding: 20px;
              white-space: pre-wrap; }
              hr { margin: 20px 0; }
              .text-center { text-align: center; }
              .text-muted { color: #888; }
              .small { font-size: 0.85rem; }
            </style>
          </head>
          <body>
          
            ${content.innerHTML}
          </body>
        </html>
      `);
    win?.document.close();
    setTimeout(() => {
      win?.print();
      win?.close();
    }, 500);
  }

  downloadPDF() {
    const content = document.getElementById("printContent");
    if (!content) return;

    html2pdf()
      .from(content)
      .set({
        margin: 0.5,
        filename: "certificate.pdf",
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
      })
      .save();
  }

  public onselectFacilityId(): Promise<void> {
    return new Promise((resolve) => {
      this.sharedservice
        .getFacility(this.response.facilityId)
        .then((response) => {
          this.facilityPrintRecord = response;
          console.log("Facility Print Record:", this.facilityPrintRecord);

          if (response.base64LogoString != null) {
            this.facilityPrintRecord.facilityLogo =
              this.sanitizer.bypassSecurityTrustUrl(response.base64LogoString);
          }

          if (response.base64LetterHead) {
            this.facilityImage = this.sanitizer.bypassSecurityTrustUrl(
              response.base64LetterHead
            );
          } else {
            this.facilityImage = "";
          }

          this.currentdate = this.datepipe.transform(
            new Date(),
            this.commonMethod.dateTimepipeFormat
          );

          if (response.base64FooterHead) {
            this.footerImage = this.sanitizer.bypassSecurityTrustUrl(
              response.base64FooterHead
            );
          } else {
            this.footerImage = "";
          }

          var countryid = response.facilityAddress.country;
          var cityid = response.facilityAddress.city;
          var stateId = response.facilityAddress.state;
          this.facilityPrintRecord.country = this.countryList.find(
            (x) => x.id === countryid
          ).displayName;
          var state = this.statList.find((x) => x.id === stateId);
          if (state) {
            this.facilityPrintRecord.state = state.displayName;
          } else {
            this.facilityPrintRecord.state = "";
          }

          var city = this.cityList.find((x) => x.id === cityid);
          if (city) {
            this.facilityPrintRecord.city = city.displayName;
          } else {
            this.facilityPrintRecord.city = "";
          }
          console.log("facility record :" + this.facilityPrintRecord);
          this.facilityAddress =
            this.sanitizer.bypassSecurityTrustUrl(
              this.facilityPrintRecord.facilityLogo
            ) +
            "#,#" +
            this.facilityPrintRecord["displayName"] +
            "#,#" +
            this.facilityPrintRecord.facilityAddress["addressLine1"] +
            this.facilityPrintRecord.facilityAddress["addressLine2"] +
            this.facilityPrintRecord.city +
            this.facilityPrintRecord.state +
            this.facilityPrintRecord.country +
            "#,#" +
            this.facilityPrintRecord.facilityAddress["phoneNumber1"] +
            "#,#" +
            this.facilityPrintRecord.facilityAddress["emailId"];
          resolve();
        })
        .catch((reason) => {
          console.log(reason);
          resolve();
        });
    });
  }
}
