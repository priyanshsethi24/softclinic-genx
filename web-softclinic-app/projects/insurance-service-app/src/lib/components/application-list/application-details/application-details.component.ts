import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import {
  InsuranceApplicationDetailsModel,
  InsuranceApplicationModel,
} from "../../../models/insurance-application-model";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { InsuranceApplicationService } from "../../../services/insurance-application.service";
import { ActivatedRoute, Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { RejectedResponse } from "pck-api";
import { SharedService } from "../../../services/shared.service";
import { DomSanitizer } from "@angular/platform-browser";
import { PatientregistrationService } from "patient-service-app";
import { DatePipe, DecimalPipe } from "@angular/common";
import { TpiMasterService } from "../../../services/tpi-master.service";

@Component({
  selector: "ins-application-details",
  templateUrl: "./application-details.component.html",
  styleUrls: ["./application-details.component.css"],
})
export class ApplicationDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() tableListName: string = "Insurance-Application-details-list";
  item: InsuranceApplicationModel = new InsuranceApplicationModel();
  addItem: InsuranceApplicationDetailsModel =
    new InsuranceApplicationDetailsModel();
  insuranceApplicationDetails: InsuranceApplicationDetailsModel[] =
    new Array<InsuranceApplicationDetailsModel>();

  fGroup = new FormGroup({
    Code: new FormControl(),
    PatientId: new FormControl(),
    CrNo: new FormControl(),
    AdmissionId: new FormControl(),
    AdmissionStatus: new FormControl(),
    OrganizationId: new FormControl(),
    EstimatedAmount: new FormControl(),
    AppliedAmount: new FormControl(),
    DignosisId: new FormControl(),
    ApplicationStatus: new FormControl(),
    DateTime: new FormControl(),
  });

  AddFGroup = new FormGroup({
    FreeText: new FormControl(),
    ServiceGroupId: new FormControl(),
    Amount: new FormControl(),
  });

  submitted = false;
  module: string = "INSURANCEAPPLICATION";
  applicationStatusData: CommonDropdownModel[] = [];
  DignosisData: CommonDropdownModel[] = [];
  GenderData: CommonDropdownModel[] = [];
  consultingdoctorData: CommonDropdownModel[] = [];
  serviceGroupData: CommonDropdownModel[] = [];
  disableFlag: boolean = true;
  disableSaveButton: boolean = false;
  selectedtabIndex: any = 0;
  newStringTab: string;
  historyTab: string;
  admissionModel: any;

  constructor(
    private insuranceApplicationService: InsuranceApplicationService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public sanitizer: DomSanitizer,
    public patientregistrationService: PatientregistrationService,
    public common: CommonMethod,
    public datepipe: DatePipe,
    private _decimalPipe: DecimalPipe,
    private tpiMasterService: TpiMasterService
  ) {}

  get fControls() {
    return this.fGroup.controls;
  }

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

  ngOnInit() {
    this.newStringTab = this.translationService.translate(
      "InsuranceApplication.NewTab"
    );
    this.historyTab = this.translationService.translate(
      "InsuranceApplication.HistoryTab"
    );

    this.insuranceApplicationService
      .fetch_Enum("ApplicationStatus")
      .then((response) => {
        this.applicationStatusData = response;
      });

    this.sharedService
      .fethCPOEOdata("diagnosiss", "", "id,name,displayName")
      .then((response) => {
        this.DignosisData = response.value;
      });

    this.sharedService
      .getserviceslist("type eq 'servicegroup'", "")
      .then((response: any) => {
        this.serviceGroupData = response.value;
      });

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.insuranceApplicationService
          .getInsuranceinsuranceApplication(id)
          .then((response) => {
            this.item = response;
          });
      } else {
        this.item = new InsuranceApplicationModel();
        this.item.status = "ACTIVE";

        this.item.insuranceRegistrationId = this.route.snapshot.paramMap.get(
          "insuranceRegistrationId"
        );
        this.item.patientId = this.route.snapshot.paramMap.get("patientId");
        this.item.crNo = this.route.snapshot.paramMap.get("crNo");
        this.item.crNo = decodeURIComponent(this.item.crNo);
        this.item.admissionId = this.route.snapshot.paramMap.get("admissionId");
        this.item.admissionStatus =
          this.route.snapshot.paramMap.get("admissionStatus");
        this.item.organizationId =
          this.route.snapshot.paramMap.get("organizationId");
        this.item.dateTime = new Date();
      }
      this.GetPatientDetail(this.item.patientId);
    });
    this.bindcompo();
  }

  bindcompo() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.insuranceApplicationDetails.forEach((element) => {
            element["serviceGroupName"] = this.serviceGroupData?.find(
              (x) => x.id == element.serviceGroupId
            )?.displayName;
          });
          console.log("filter :", filter);
          resolve(this.insuranceApplicationDetails);
        })
    );

    this.tableComponent.bindFooterRow(
      () =>
        new Promise((resolve) => {
          const footerRow = this.calculateFooterRow(
            this.tableComponent.dataSource.data
          );
          resolve(footerRow);
        })
    );
  }

  private calculateFooterRow(totldata: any[]) {
    const footerRow: any = {
      amount: 0,
    };

    totldata.forEach((data) => {
      footerRow.amount += parseFloat(data.amount);
    });
    this.item.estimatedAmount = footerRow.amount;
    this.item.appliedAmount = footerRow.amount;

    for (const key in footerRow) {
      footerRow[key] = this._decimalPipe.transform(
        Number(footerRow[key]),
        "1.2-2"
      );
    }
    return footerRow;
  }

  actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteService(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  deleteService(row: InsuranceApplicationDetailsModel) {
    this.tableComponent.refresh();
    let index = this.insuranceApplicationDetails.findIndex((x) => x == row);
    this.insuranceApplicationDetails.splice(index, 1);
    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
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
            .then(async (response) => {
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
              this.item.dob = this.datepipe.transform(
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

    if (orgData.value.length > 0 || tpiData.value.length > 0) {
      this.item.tpiDetails =
        (orgData?.value?.[0]?.name || "") +
        (tpiData?.value?.[0]?.name ? " / " + tpiData.value[0].name : "");
    } else {
      this.item.tpiDetails = "Self";
    }
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onCheckBoxValueChanged(Item) {
    this.addItem.freeTextFlag = !Item.freeTextFlag;
    this.disableFlag = this.addItem.freeTextFlag == true ? false : true;
  }

  onDateChange(datevalue) {
    this.item.dateTime = datevalue;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.disableSaveButton = true;

    this.fGroup.markAllAsTouched();
    this.submitted = true;
    if (this.fGroup.invalid) {
      this.disableSaveButton = false;
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (this.item.appliedAmount > this.item.estimatedAmount) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "InsuranceApplication.AppliedAmountValidation"
        )
      );
      this.disableSaveButton = false;
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    if (this.item.applicationStatus == "REJECT") {
      this.item.appliedAmount = -this.item.appliedAmount;
      this.item.estimatedAmount = -this.item.estimatedAmount;
    }
    this.item.insuranceApplicationDetails = this.insuranceApplicationDetails;
    if (this.item.id) {
      this.insuranceApplicationService.update(this.item).then(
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
      this.insuranceApplicationService.create(this.item).then(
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

  AddInsuranceDetails() {
    this.AddFGroup.markAllAsTouched();
    if (this.AddFGroup.invalid) {
      return;
    }

    if (!(this.addItem.amount > 0)) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("InsuranceApplication.AmountReq")
      );
      return;
    }

    if (this.addItem.freeTextFlag && !this.addItem.freeText) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("InsuranceApplication.FreeTextReq")
      );
      return;
    } else if (!this.addItem.freeTextFlag && !this.addItem.serviceGroupId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "InsuranceApplication.ServiceGroupIdReq"
        )
      );
      return;
    }

    this.insuranceApplicationDetails.push(this.addItem);
    this.tableComponent.refresh();
    this.clearinsuranceApplicationDetails();
  }

  clearinsuranceApplicationDetails() {
    this.addItem = new InsuranceApplicationDetailsModel();
    this.disableFlag = true;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onItemDetailTextValueChange(field) {
    this.addItem[field.text] = field.value;
  }

  onApplicationStatusSelection(event) {
    this.item.applicationStatus = event;
  }

  onserviceGroupIdSelection(event) {
    this.addItem.serviceGroupId = event;
  }

  onDignosisSelection(event) {
    this.item.diagnosisId = event;
  }

  onEditInsuranceApplication(applicationId) {
    this.selectedtabIndex = 0;
    this.insuranceApplicationService
      .getInsuranceinsuranceApplication(applicationId)
      .then((response: any) => {
        this.item = response;
        this.insuranceApplicationDetails =
          this.item.insuranceApplicationDetails;
        this.tableComponent.refresh();
        this.GetPatientDetail(this.item.patientId);
      });
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/insurance/application"]);
  }
}
