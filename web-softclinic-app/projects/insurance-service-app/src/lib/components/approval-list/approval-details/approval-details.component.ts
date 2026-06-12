import { Component, HostListener, OnInit } from '@angular/core';
import { InsuranceApprovalModel } from '../../../models/insurance-approval-model';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonDropdownModel, CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { InsuranceApprovalService } from '../../../services/insurance-approval.service';
import { RejectedResponse } from 'pck-api';
import { DatePipe, DecimalPipe } from '@angular/common';
import { DomSanitizer } from '@angular/platform-browser';
import { SharedService } from '../../../services/shared.service';
import { PatientregistrationService } from 'patient-service-app';
import { InsuranceApplicationService } from '../../../services/insurance-application.service';
import { TpiMasterService } from '../../../services/tpi-master.service';

@Component({
  selector: 'ins-approval-details',
  templateUrl: './approval-details.component.html',
  styleUrls: ['./approval-details.component.css']
})
export class ApprovalDetailsComponent implements OnInit {
  item: InsuranceApprovalModel = new InsuranceApprovalModel();
  module: string = "INSURANCEAPPROVAL";
  selectedtabIndex: any = 0;
  disableSaveButton: boolean = false;
  submitted = false;
  newStringTab: string;
  historyTab: string;
  GenderData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  approvalStatusData: CommonDropdownModel[] = [];
  insuranceApplicationData: any = [];
  patientId: string;
  rejactionOfApprovalData: any = [];
  admissionModel: any;

  fGroup = new FormGroup({
    Code: new FormControl(),
    ApprovalStatus: new FormControl(),
    InsuranceApplicationId: new FormControl(),
    AppliedAmount: new FormControl(),
    ApprovedAmount: new FormControl(),
    PreviousApprovedAmount: new FormControl(),
    BalanceAmount: new FormControl(),
    Remarks: new FormControl(),
    DateTime: new FormControl(),
    RejectionApprovalId: new FormControl(),
    RejectionBalanceAmount: new FormControl()
  });

  constructor(private route: ActivatedRoute,
    private router: Router,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private insuranceApprovalService: InsuranceApprovalService,
    private insuranceApplicationService: InsuranceApplicationService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    private _decimalPipe: DecimalPipe,
    public sanitizer: DomSanitizer,
    private sharedService: SharedService,
    public patientregistrationService: PatientregistrationService,
    private tpiMasterService: TpiMasterService) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save();
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit(): void {
    this.newStringTab = this.translationService.translate("InsuranceApplication.NewTab");
    this.historyTab = this.translationService.translate("InsuranceApplication.HistoryTab");

    this.item.insuranceRegistrationId = this.route.snapshot.paramMap.get('insuranceRegistrationId');
    this.patientId = this.route.snapshot.paramMap.get('patientId');
    this.item.admissionId = this.route.snapshot.paramMap.get('admissionId');

    this.item.patientId = this.patientId;
    this.item.dateTime = new Date();

    this.insuranceApplicationService.fetch_Enum("ApplicationStatus").then((response) => {
      this.approvalStatusData = response;
    });

    this.insuranceApplicationService.fetchOdata("insuranceRegistrationId eq " + this.item.insuranceRegistrationId, "*").then((response) => {
      this.insuranceApplicationData = response.value;
    });

    this.GetPatientDetail(this.item.patientId);
  }

  async GetPatientDetail(patientId: string) {
    this.admissionModel = await this.sharedService.getDirectAdmissionById(this.item.admissionId);

    this.patientregistrationService.getPatientregistration(patientId).then((mainResponse) => {
      if(mainResponse["patientPhotographDetail"]) {
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(mainResponse["patientPhotographDetail"].imagePath);
      }
      this.BindMasterData().then(() => {
        this.sharedService.getPatientregistrationcrno(mainResponse['code']).then((response) => {
          var timeDiff = Math.abs(Date.now() - new Date(response.patregi.dob).getTime());
          this.item.firstName = response.patregi.firstName;
          this.item.lastName = response.patregi.lastName;
          if(this.item.lastName == null) {
            this.item.lastName = "";
          }
          this.item.displayName = response.patregi.displayName;
          this.item.displayCode = response.patregi.code;
          this.item.dob = this.datepipe.transform(response.patregi.dob, this.common.datepipeFormat);
          if (this.GenderData.length > 0)
            this.item.gender = this.GenderData.find(x => x.id == response.patregi.gender).displayName;
          this.item.motherCrNo = this.item.firstName + " " + this.item.lastName;
          this.item.mobileNo = response.patientContactDetail.mobileNo;
          this.item.middleName = response.patregi.middleName;
          this.item.doctorName = this.consultingdoctorData.find(x => x.id === this.admissionModel.admittingConsultantId)?.displayName;
          if (response && response["patientPhotographDetail"] && response["patientPhotographDetail"].imagePath != null && response["patientPhotographDetail"].imagePath != "" && response["patientPhotographDetail"].imagePath != undefined)
            this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
          else if (this.item.gender == "Female")
            this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/female-shape.png");
          else
            this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl("./assets/images/avatars/man-shape.png");

          this.common.generateAddressFromObject(response["patientContactDetail"]).then((add) => {
            this.item.address = add;
          });
        });
      })
    });
    var orgData = await this.sharedService.getorganizations("id eq " + this.admissionModel.admissionEligibility[0]?.organisationId, "*");
    var tpiData = await this.tpiMasterService.fetchOdata("id eq " + this.admissionModel.admissionEligibility[0]?.tpiId, "*");

    if(orgData.value.length > 0 && tpiData.value.length > 0) {
      this.item.tpiDetails = (orgData?.value?.[0]?.name || "") +
        (tpiData?.value?.[0]?.name ? " / " + tpiData.value[0].name : "");
    }
    else {
      this.item.tpiDetails = "Self"
    }
  }

  BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if(!current.GenderData || current.GenderData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.patientregistrationService.fetch_Enum("Gender"),
          this.sharedService.geConsultingDoctorList()
        ]).then(function (response: any) {
          current.GenderData = response[0];
          current.consultingdoctorData = response[1];
          resolve();
        });
      }
      else {
        resolve();
      }
    });
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.disableSaveButton = true;

    this.fGroup.markAllAsTouched();
    this.submitted = true;
    if(this.fGroup.invalid) {
      this.disableSaveButton = false;
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.approvalStatus == "APPROVE") {
      if(this.item.approvedAmount > this.item.balanceAmount) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("InsuranceApproval.ApprovedAmountValidation")
        );
        this.disableSaveButton = false;
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
    } else if(this.item.approvalStatus == "REJECT") {
      if (Number(this.item.approvedAmount) > Number(this.item.rejectionBalanceAmount)) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("InsuranceApproval.RejectionAmountValidation")
        );
        this.disableSaveButton = false;
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }

      this.item.approvedAmount = - this.item.approvedAmount;
    }

    if(this.item.id) {
      this.insuranceApprovalService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
          this.disableSaveButton = false;
        }
      );
    } else {
      this.insuranceApprovalService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.backToList();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
          this.disableSaveButton = false;
        }
      );
    }
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onApprovalStatusSelection(event) {
    this.item.approvalStatus = event;
  }

  onDateChange(datevalue) {
    this.item.dateTime = datevalue;
  }

  onInsuranceApplicationSelection(event) {
    this.item.insuranceApplicationId = event;
    this.item.appliedAmount = this.insuranceApplicationData.find(x => x.id == event)?.appliedAmount;
    this.item.balanceAmount = 0.00;
    this.item.previousApprovedAmount = 0;

    this.insuranceApprovalService.getInsuranceApprovalByApplication(this.item.insuranceApplicationId).then((response) => {
      response.forEach(element => {
        if (element.approvalStatus === "APPROVE" || element.approvalStatus === "REJECT")
          this.item.previousApprovedAmount += element.approvedAmount;
      });
      this.rejactionOfApprovalData = response.filter(x => x.approvalStatus === "APPROVE");
      this.rejactionOfApprovalData.forEach(element => {
        element.code = element.code + " - Amount:" + element.approvedAmount;
      });
      this.item.balanceAmount = this.item.appliedAmount - this.item.previousApprovedAmount;
    });
  }

  onRejectionApprovalSelection(event) {
    this.item.rejectionApprovalId = event;
    var rejectionBalanceAmount = 0;

    this.insuranceApprovalService.fetchOdata("approvalStatus eq 'REJECT' and RejectionApprovalId eq " + this.item.rejectionApprovalId, "*", true).then((response) => {
      response.value.forEach(element => {
        rejectionBalanceAmount += element.approvedAmount;
      });
      this.item.rejectionBalanceAmount = this.rejactionOfApprovalData.find(x => x.id == this.item.rejectionApprovalId)?.approvedAmount + rejectionBalanceAmount;
    });
  }

  onEditInsuranceApproval(approvalId) {
    this.selectedtabIndex = 0;
    this.insuranceApprovalService.getInsuranceApproval(approvalId).then(
      (response: any) => {
        this.item = response;
        this.GetPatientDetail(this.patientId);
      }
    )
  }

  onCancelledInsuranceApproval(approvalId) {
    this.selectedtabIndex = 0;
    this.insuranceApprovalService.getInsuranceApproval(approvalId).then(
      (response: any) => {
        let item = response;
        item.approvalStatus = "CANCELLED";
        item.approvedAmount = item.approvedAmount
        this.insuranceApprovalService.update(item).then(
          (response: any) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("InsuranceApproval.ApprovalCancelledSuccess")
            );
          });
      }
    )
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/insurance/approval"]);
  }
}
