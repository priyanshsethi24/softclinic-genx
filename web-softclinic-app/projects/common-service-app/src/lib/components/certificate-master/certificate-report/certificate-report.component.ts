import { DatePipe, Location } from '@angular/common';
import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { PharmacyPosModel } from '../../../models/pharmacy-pos-model';
import { PatregiModel } from '../../../models/patregi-model';
import moment from 'moment';
import { ButtonDropdownModel, CommonDropdownModel, CommonMethod, Filter, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { certificateMasterData } from '../../../models/certificate-model';
import { CertificatemasterService } from '../../../services/certificatemaster-service';
import { RejectedResponse } from 'pck-api';
import { Router } from '@angular/router';
import * as html2pdf from 'html2pdf.js';
import { NgxPrinterService } from 'ngx-printer';
import { SharedService } from '../../../services/shared.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'cmn-certificate-report',
  templateUrl: './certificate-report.component.html',
  styleUrls: ['./certificate-report.component.css']
})
export class CertificateReportComponent implements OnInit {
  @ViewChild("certificatePrint", { static: true }) certificatePrint: TemplateRef<any>;
  text: string = "Appointment";
  patientType = "OPD"
  eventSave: any;
  filter: Filter = new Filter();
  certificateType: any = [];
  selectedNameId: string = '';
  optionArray: Array<ButtonDropdownModel> = [];
  selectedCertificateType: any;
  item: PharmacyPosModel = new PharmacyPosModel();
  patregiModel: PatregiModel = new PatregiModel();
  patientRegistrationformGroup: FormGroup;
  showaddPatient: boolean = true;
  primaryConsultantData: any;
  itemCertificate: certificateMasterData = new certificateMasterData();
  certificatenameArray: any = [];
  selectedCertificateTypeName
  config: AngularEditorConfig = {
    editable: false,
    spellcheck: true,
    sanitize: false,
    height: '20rem',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    toolbarHiddenButtons: [
      ['insertImage', 'insertVideo']  // Hide these two buttons
    ]
  };
  isIpdPatientType: boolean = false;
  formGroup = new FormGroup({
    referredBy: new FormControl("", Validators.required),
    billType: new FormControl(""),
    patientType: new FormControl(""),
    Code: new FormControl(null),
    refId: new FormControl("", Validators.required),
    certificateType: new FormControl(null),
    VisitTypeId: new FormControl(null),
    visitNumber: new FormControl(null),
  });
  selectedCodeId: any;
  response: any;
  facilityPrintRecord: any;
  facilityImage: any;
  footerImage: any;
  currentdate: any;
  facilityAddress: string;
  countryList: CommonDropdownModel[] = [];
  statList: CommonDropdownModel[] = [];
  cityList: CommonDropdownModel[] = [];
  certificateTypeData = [
    { display: "Consent", value: "consent" },
    { display: "Medical", value: "medical" },
    { display: "Admission", value: "admission" },
    { display: "Discharge", value: "discharge" },
    { display: "Surgical", value: "surgical" },
    { display: "Vaccination", value: "vaccination" },
    { display: "Referral", value: "Referral" },
    { display: "Mental Health", value: "mentalhealth" },
    { display: "Pregnancy", value: "pregnancy" },
    { display: "Death", value: "death" },
    { display: "Chronic Illness", value: "chronicillness" },
    { display: "Emergency", value: "emergency" },
    { display: "Injury", value: "injury" },
    { display: "Letter", value: "letter" },
    { display: "Leave", value: "leave" },
    { display: "Greeting", value: "greeting" },
    { display: "Other", value: "other" }
  ];
  printType: 'print' | 'download' | 'email' = 'print';
  letterType: 'letterhead' | 'plain' = 'plain';
  multiReport: boolean = false;
  showPreview: boolean = false;
  visitTypeData: any;
  visitTypeCodes: any = [];

  constructor(private location: Location,
    public commonmethod: CommonMethod,
    public translationService: ResourceTranslationService,
    public certificatemasterservice: CertificatemasterService,
    public formValidationService: FormValidationService,
    public router: Router,
    public sharedservice: SharedService,
    public sanitizer: DomSanitizer,
    public datepipe: DatePipe) { }

  ngOnInit(): void {
    this.optionArray.push({ text: this.translationService.translate("Common.SaveandPrint") });
    this.sharedservice.fetch_Enum_From_PatientService('ApplicableVisitType').then((res) => {
      this.visitTypeData = res.filter(item => item.displayName === 'Out Patient' || item.displayName === 'In Patient');
    });
    this.getTypeList();
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.location.back();
  }

  CallBackOptionBtnClick(event) {
    this.eventSave = event;

    if(event.btnText === 'Save') {
      this.save(event, false);
    } else {
      this.save(event, true);
    }
  }

  onVisitNumberchange(event) {
  }

  CallBackPatientInfo(event) {
    setTimeout(() => {
      this.patregiModel = event;
      this.item.patientId = this.patregiModel.id;
    }, 3000);
  }

  clearSelection(event, args) {
    if(event == "") {
      this.clearAll();
    }
  }

  clearAll() {
    this.formGroup.markAsUntouched();
    this.item = new PharmacyPosModel();
    this.patregiModel = new PatregiModel();
    this.certificateTypeData = [];
    this.item.certificateName = null;
    this.certificatenameArray = [];
    this.itemCertificate.templateEditor = null;
  }

  HideVisibilityAddPatient() {
    this.showaddPatient = true;
  }

  CallBackGetPatientId(event) {
    this.item.patientId = event
    this.showaddPatient = false;
  }

  getPateintClick(event: any) {
    this.item.crNo = event
  }

  getVisitEntry(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getVisitData(
          "patientId eq " + this.item.patientId + " and visitType eq '" + this.item.visitTypeId + "'",
          "*"
        )
      ]).then((response: any) => {
        this.visitTypeCodes = response[0].value.map(item => ({
          id: item.code,
          displayName: item.code // You can customize displayName if needed
        }));
        console.log("res", this.visitTypeCodes);
        resolve();
      });

    });

  }

  /*   radioChange(event) {
      this.clearSelection("", 'clearCard');
      this.patientType = event;
      if(event == "IPD") {
        this.isIpdPatientType = true;
        this.showaddPatient = false;
      }
      if(event == "OPD") {
        this.isIpdPatientType = false;
      }
      this.patientType = event;
      this.item.patientType = event;
    } */

  onClearSelect() {
    var clearText = this.translationService.translate("Common.AreYouSureYouWantToClear");
    Swal.fire({
      title: 'Warning',
      text: clearText,
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        this.clearAll();
      }
    });
  }

  getTypeList() {
    const selectedId = this.selectedCodeId
      ? this.selectedCodeId
      : this.selectedNameId;

    this.certificatemasterservice
      .getCertificateTemplateMasters(
        this.filter,
        selectedId)
      .then((response: any) => {
        this.certificateType = response?.body;
        this.item.userId = this.commonmethod.getTokenValue("UserId");
        if(this.item.userId) {
          this.sharedservice.getSystemSetting(this.item.userId).then((response) => {
            if(response) {
              this.response = response;
              console.log("System Setting:", this.response);
              this.onselectFacilityId();
            }
          });
        }
      })
  }

  capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  selectSubType(sub: string) {
    this.selectedCertificateTypeName = sub;
    this.item.certificateName = sub;
    this.getTextEditorval();
  }

  getTextEditorval() {
    this.certificatemasterservice
      .getCertificateData(this.item.patientId, this.item.certificateType, this.item.certificateName, this.item.visitTypeId, this.item.visitNumberId)
      .then((response) => {
        console.log("Certificate Data Response:", response);
        this.itemCertificate.templateEditor = response?.body?.templateEditor
          ?.replace(/<p[^>]*>/g, '<div>')
          ?.replace(/<\/p>/g, '</div>')
          ?.replace(/<br\s*\/?>/g, '') || '';

      });
  }

  onFilterValueChange(event) {
    this.item.certificateType = event;
    this.selectedCertificateType = event;

    this.certificatemasterservice
      .getCertificateName(this.item.certificateType)
      .then((response) => {
        this.certificatenameArray = response || [];
        if(this.certificatenameArray.length > 0) {
          this.selectSubType(this.certificatenameArray[0]?.certificateName);
        } else {
          this.selectedCertificateTypeName = null;
          this.item.certificateName = null;
          this.itemCertificate.templateEditor = null;
        }
      });
  }

  onPreviousReport() {
    this.router.navigate(["/generalmaster/certificatereport/previousreport"]);
  }

  save(event, isPrint: boolean) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(!isPrint) {
      const certificatePayload: certificateMasterData = new certificateMasterData();
      if(!this.item.patientId || !this.item.certificateName || !this.item.certificateType || !this.item.visitTypeId) {
        // Handle missing patientId case
        this.eventSave.event.srcElement.disabled = false;
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.Required")
        );
      } else {
        // Map common fields (copy those that exist in both models)
        certificatePayload.patientId = this.item.patientId;
        certificatePayload.patientType = this.item.patientType;
        certificatePayload.certificateName = this.item.certificateName;
        certificatePayload.certificateType = this.item.certificateType;
        certificatePayload.visitNumberId = this.item.visitNumberId;
        certificatePayload.templateEditor = this.itemCertificate.templateEditor
          ?.replace(/<p[^>]*>/g, '<div>')
          ?.replace(/<\/p>/g, '</div>')
          ?.replace(/<br\s*\/?>/g, '');

        SwalLoaderUtility.showLoader();
        this.certificatemasterservice.certificateReportcreate(certificatePayload).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.eventSave.event.srcElement.disabled = true;
          this.backToList();
          SwalLoaderUtility.hideLoader();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
          this.eventSave.event.srcElement.disabled = false;
          SwalLoaderUtility.hideLoader();
        });
      }
    } else {
      if(!this.item.patientId || !this.item.certificateName || !this.item.certificateType) {
        // Handle missing patientId case
        this.eventSave.event.srcElement.disabled = false;
        this.formValidationService.showFailerToast(
          this.translationService.translate("Common.Required")
        );
      } else {
        const certificatePayload: certificateMasterData = new certificateMasterData();
        certificatePayload.patientId = this.item.patientId;
        certificatePayload.patientType = this.item.visitTypeId;
        certificatePayload.certificateName = this.item.certificateName;
        certificatePayload.certificateType = this.item.certificateType;
        certificatePayload.templateEditor = this.itemCertificate.templateEditor;
        console.log("Certificate Payload:", certificatePayload);
        SwalLoaderUtility.showLoader();
        this.certificatemasterservice.certificateReportcreate(certificatePayload).then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          if (isPrint) this.openPreview();
          this.eventSave.event.srcElement.disabled = true;
          //  this.backToList();
          SwalLoaderUtility.hideLoader();
        }, (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
          this.eventSave.event.srcElement.disabled = false;
          SwalLoaderUtility.hideLoader();
        });
      }
    }
  }

  openPreview() {
    if(!this.itemCertificate.templateEditor) {
      this.formValidationService.showFailerToast("No template content to preview");
      return;
    }
    this.showPreview = true;
  }

  closePreview() {
    this.showPreview = false;
  }

  handlePrint() {
    switch(this.printType) {
      case 'print':
        this.printNow();
        break;
      case 'download':
        this.downloadPDF();
        break;
    }
  }

  printNow() {
    const content = document.getElementById('printContent');
    if (!content) return;

    const win = window.open('', '_blank', 'width=1024,height=800');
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
    const content = document.getElementById('printContent');
    if (!content) return;

    html2pdf().from(content).set({
      margin: 0.5,
      filename: 'certificate.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
    }).save();
  }

  public onselectFacilityId(): Promise<void> {
    return new Promise(resolve => {
      this.sharedservice.getFacility(this.response.facilityId).then(
        (response) => {
          this.facilityPrintRecord = response;
          console.log("Facility Print Record:", this.facilityPrintRecord);

          if(response.base64LogoString != null) {
            this.facilityPrintRecord.facilityLogo = this.sanitizer.bypassSecurityTrustUrl(response.base64LogoString);
          }

          if(response.base64LetterHead) {
            this.facilityImage = this.sanitizer.bypassSecurityTrustUrl(response.base64LetterHead);
          } else {
            this.facilityImage = '';
          }
          this.currentdate = this.datepipe.transform(new Date(), this.commonmethod.dateTimepipeFormat);

          if(response.base64FooterHead) {
            this.footerImage = this.sanitizer.bypassSecurityTrustUrl(response.base64FooterHead);
          } else {
            this.footerImage = '';
          }

          var countryid = response.facilityAddress.country;
          var cityid = response.facilityAddress.city;
          var stateId = response.facilityAddress.state;
          this.facilityPrintRecord.country = this.countryList.find(x => x.id === countryid).displayName;
          var state = this.statList.find(x => x.id === stateId);
          if(state) {
            this.facilityPrintRecord.state = state.displayName;
          }
          else {
            this.facilityPrintRecord.state = "";
          }

          var city = this.cityList.find(x => x.id === cityid);
          if(city) {
            this.facilityPrintRecord.city = city.displayName;
          }
          else {
            this.facilityPrintRecord.city = "";
          }
          console.log("facility record :" + this.facilityPrintRecord);
          this.facilityAddress = this.sanitizer.bypassSecurityTrustUrl(this.facilityPrintRecord.facilityLogo) + "#,#" + this.facilityPrintRecord['displayName'] + "#,#" + this.facilityPrintRecord.facilityAddress['addressLine1'] + this.facilityPrintRecord.facilityAddress['addressLine2'] + this.facilityPrintRecord.city + this.facilityPrintRecord.state + this.facilityPrintRecord.country + "#,#" + this.facilityPrintRecord.facilityAddress['phoneNumber1'] + "#,#" + this.facilityPrintRecord.facilityAddress['emailId'];
          resolve();

        }).catch((reason) => {
          console.log(reason);
          resolve();
        });
    });
  }

  selectVisitType(event) {
    this.item.visitTypeId = event;
    console.log(" this.item.visitTypeId ", this.item.visitTypeId);

    //  this.item.patientType = event;
    this.getVisitEntry()
  }

  selectvisitNumber(event) {
    this.item.visitNumberId = event;
  }
}

