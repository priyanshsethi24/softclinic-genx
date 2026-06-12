import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { ClaimDetails, ClaimModel } from "../../../models/claim-model";
import { ActivatedRoute, Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  ResourceTranslationService,
  TableComponent,
} from "pck-general-components";
import { PatientregistrationService } from "patient-service-app";
import { SafeDateFormatter } from "common-service-app";
import { DomSanitizer } from "@angular/platform-browser";
import { DatePipe } from "@angular/common";
import { SharedService } from "../../../services/shared.service";
import { FormControl, FormGroup } from "@angular/forms";
import { InsuranceApplicationService } from "../../../services/insurance-application.service";
import { InsuranceApprovalService } from "../../../services/insurance-approval.service";
import { ClaimService } from "../../../services/claim.service";
import { RejectedResponse } from "pck-api";
import { MatIconModule } from "@angular/material/icon";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { TpiMasterService } from "../../../services/tpi-master.service";

@Component({
  selector: "ins-claim-details",
  templateUrl: "./claim-details.component.html",
  styleUrls: ["./claim-details.component.css"],
})
export class ClaimDetailsComponent implements OnInit {
  @ViewChild("ApprovalListTable", { static: true })
  public ApprovalListTableComponent: TableComponent;
  @ViewChild("ClaimDetailsTable", { static: true })
  public ClaimDetailsTableComponent: InlineEditableTableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Insurance-Claim-Details-list";

  item: ClaimModel = new ClaimModel();
  insuranceRegistrationId: string;
  patientId: string;
  organizationId: string;
  facilityId: string;

  admissionId: string;
  GenderData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  ClaimDetailsList: ClaimDetails[] = new Array<ClaimDetails>();
  disableSaveButton: boolean = false;

  modalReference: NgbModalRef;

  fGroup = new FormGroup({
    Code: new FormControl(),
  });
  admissionModel: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public common: CommonMethod,
    public patientregistrationService: PatientregistrationService,
    public sanitizer: DomSanitizer,
    public datepipe: DatePipe,
    private sharedService: SharedService,
    private insuranceApprovalService: InsuranceApprovalService,
    private insuranceApplicationService: InsuranceApplicationService,
    private claimService: ClaimService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    private tpiMasterService: TpiMasterService
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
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

  async ngOnInit(): Promise<void> {
    this.insuranceRegistrationId = this.route.snapshot.paramMap.get(
      "insuranceRegistrationId"
    );
    this.patientId = this.route.snapshot.paramMap.get("patientId");
    this.admissionId = this.route.snapshot.paramMap.get("admissionId");
    this.organizationId = this.route.snapshot.paramMap.get("organizationId");
    this.facilityId = this.route.snapshot.paramMap.get("facilityId");
    this.item.admissionId = this.route.snapshot.paramMap.get("admissionId");

    this.bindcompo();
    this.GetPatientDetail(this.patientId);
    this.item = await this.claimService.getClaimByRegistration(
      this.insuranceRegistrationId
    );

    if (!this.item) {
      this.item = new ClaimModel();
      this.item.patientId = this.patientId;
      this.item.insuranceRegistrationId = this.insuranceRegistrationId;
      this.item.organizationId = this.organizationId;
      this.item.facilityId = this.facilityId;
    }
    this.GetInvoiceSettlementDetails(this.admissionId);
  }

  bindcompo() {
    this.ApprovalListTableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.insuranceApplicationService
            .fetchOdata(
              "insuranceRegistrationId eq " + this.insuranceRegistrationId,
              "*"
            )
            .then((applicationData) => {
              this.insuranceApprovalService
                .getInsuranceApprovalHistory(this.insuranceRegistrationId)
                .then((response: any) => {
                  response.forEach((element) => {
                    element.dateTime = SafeDateFormatter.format(
                      this.datepipe,
                      element.dateTime,
                      this.common.datepipeFormat
                    );
                    element.applicationCode = applicationData.value.find(
                      (x) => x.id == element.insuranceApplicationId
                    )?.code;
                  });
                  resolve(response);
                });
            });
        })
    );

    // this.ApprovalListTableComponent.bindFooterRow(() =>
    //   new Promise((resolve) => {
    //     const footerRow = this.calculateFooterRow(this.historyTableComponent.dataSource.data);
    //     resolve(footerRow);
    //   })
    // );
  }

  async GetPatientDetail(patientId: string) {
    this.admissionModel = await this.sharedService.getDirectAdmissionById(
      this.item.admissionId
    );

    this.patientregistrationService
      .getPatientregistration(patientId)
      .then((mainResponse) => {
        if (mainResponse["patientPhotographDetail"]) {
          this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
            mainResponse["patientPhotographDetail"].imagePath
          );
        }
        this.BindMasterData().then(() => {
          this.sharedService
            .getPatientregistrationcrno(mainResponse["code"])
            .then((response) => {
              var timeDiff = Math.abs(
                Date.now() - new Date(response.patregi.dob).getTime()
              );
              this.item.firstName = response.patregi.firstName;
              this.item.lastName = response.patregi.lastName;
              if (this.item.lastName == null) {
                this.item.lastName = "";
              }
              this.item.displayName = response.patregi.displayName;
              this.item.displayCode = response.patregi.code;
              this.item.dob = SafeDateFormatter.format(
                this.datepipe,
                response.patregi.dob,
                this.common.datepipeFormat
              );
              if (this.GenderData.length > 0)
                this.item.gender = this.GenderData.find(
                  (x) => x.id == response.patregi.gender
                ).displayName;
              this.item.motherCrNo =
                this.item.firstName + " " + this.item.lastName;
              this.item.mobileNo = response.patientContactDetail.mobileNo;
              this.item.middleName = response.patregi.middleName;
              this.item.doctorName = this.consultingdoctorData.find(
                (x) => x.id === this.admissionModel.admittingConsultantId
              )?.displayName;
              if (
                response &&
                response["patientPhotographDetail"] &&
                response["patientPhotographDetail"].imagePath != null &&
                response["patientPhotographDetail"].imagePath != "" &&
                response["patientPhotographDetail"].imagePath != undefined
              )
                this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                  response["patientPhotographDetail"].imagePath
                );
              else if (this.item.gender == "Female")
                this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                  "./assets/images/avatars/female-shape.png"
                );
              else
                this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(
                  "./assets/images/avatars/man-shape.png"
                );

              this.common
                .generateAddressFromObject(response["patientContactDetail"])
                .then((add) => {
                  this.item.address = add;
                });
            });
        });
      });
    var orgData = await this.sharedService.getorganizations(
      "id eq " + this.admissionModel.admissionEligibility[0]?.organisationId,
      "*"
    );
    var tpiData = await this.tpiMasterService.fetchOdata(
      "id eq " + this.admissionModel.admissionEligibility[0]?.tpiId,
      "*"
    );

    if (orgData.value.length > 0 && tpiData.value.length > 0) {
      this.item.tpiDetails =
        (orgData?.value?.[0]?.name || "") +
        (tpiData?.value?.[0]?.name ? " / " + tpiData.value[0].name : "");
    } else {
      this.item.tpiDetails = "Self";
    }
  }

  GetInvoiceSettlementDetails(admissionId: string) {
    this.sharedService
      .getInvoiceSettlementByAdmissionId(admissionId)
      .then((response) => {
        if (!response.invoiceMaster) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("Claim.InvoiceNotAvailable")
          );
          this.disableSaveButton = true;
          return;
        }
        var claimDetails: ClaimDetails = new ClaimDetails();
        claimDetails.invoiceId = response.invoiceMaster.id;
        claimDetails.settlementId = response.invoiceMaster.settlementId;
        claimDetails.invoiceCode = response.invoiceMaster.code;
        claimDetails.invoiceDate = response.invoiceMaster.invoiceDatetime;
        claimDetails.invoiceDateDisplay = SafeDateFormatter.format(
          this.datepipe,
          claimDetails.invoiceDate,
          this.common.datepipeFormat
        );
        var balance = Number(
          response.settlementMaster.settlementDetail.totalPayableAmount
        );
        var setteledAmount = 0;

        response.settlementMaster.settlementPayment.forEach((element) => {
          setteledAmount =
            Number(setteledAmount) + Number(element.receivedAmount);
        });
        claimDetails.billAmount = balance;
        claimDetails.unPaidAmount = Number(balance - setteledAmount);
        claimDetails.preClaimAmount = this.item?.id
          ? Number(this.item.claimDetails[0]?.claimAmount) +
            Number(this.item.claimDetails[0]?.preClaimAmount)
          : Number(0);
        claimDetails.balAmount =
          Number(claimDetails.unPaidAmount) -
          Number(claimDetails.preClaimAmount);
        claimDetails.remark = this.item?.id
          ? this.item.claimDetails[0]?.remark
          : "";

        this.ClaimDetailsList.push(claimDetails);

        this.ClaimDetailsTableComponent.dataSource.data = this.ClaimDetailsList;
      });
  }

  BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.GenderData || current.GenderData.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.patientregistrationService.fetch_Enum("Gender"),
          this.sharedService.geConsultingDoctorList(),
        ]).then(function (response: any) {
          current.GenderData = response[0];
          current.consultingdoctorData = response[1];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.disableSaveButton = true;
    this.fGroup.markAllAsTouched();
    if (this.fGroup.invalid) {
      this.disableSaveButton = false;
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }

    this.item.claimDetails = this.ClaimDetailsTableComponent.dataSource.data;
    if (this.item.id) {
      this.claimService.update(this.item).then(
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
      this.claimService.create(this.item).then(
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

  onChangeClaimAmount(event: any, row: any) {
    if (row.claimAmount > row.balAmount) {
      row.claimAmount = 0;
      this.formValidationService.showFailerToast(
        this.translationService.translate("Claim.ClaimAmountValidation")
      );
      return;
    }
    //row.claimAmount = 0;
  }

  openModal() {
    if (this.item.patientId) {
      this.modalReference = this.modalService.open(this.modalContent, {
        size: "lg",
        windowClass: "centre-popup-custom",
        centered: true,
      });

      //this.modalReference = this.modalService.open(this.modalContent, { size: 'xl' });
      this.modalReference.result.then(
        () => {},
        () => {}
      );
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/insurance/claim"]);
  }
}
