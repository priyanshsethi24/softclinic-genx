import { Component, ElementRef, OnInit, ViewChild, Input, EventEmitter, Output, HostListener } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import { FormGroup, FormControl, Validators } from "@angular/forms";
import { cloneDeep } from "lodash-es";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
  InlineEditableTableComponent,
  MatSelectComponent,
  CommonMethod,
  SharedService
} from "pck-general-components";
import { RegistrationtypeModel } from "../../models/registrationtype-model";
import { RegistrationtypeService } from "../../services/registrationtype-service";
import { PatienttypeComponent } from './patienttype/patienttype.component';
import { RegistrationfeeComponent } from './registrationfee/registrationfee.component';
import { PatientregistrationfeeModel } from '../../models/patientregistrationfee-model';
import { PatientqueuemasterModel } from '../../models/patientqueuemaster-model';
import { RegistrationparaminfodetailModel } from '../../models/registrationparaminfodetail-model';
import { RegistrationfeatureComponent } from './registrationfeature/registrationfeature.component';
import { RejectedResponse } from "pck-api";
import { SharedService as dashboardSharedService } from "../../services/shared.service";
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';

@Component({
  selector: "psa-registrationtypes-detail",
  templateUrl: "./registrationtypes-detail.component.html",
  styleUrls: ["./registrationtypes-detail.component.scss"],
})
export class RegistrationtypesDetailComponent implements OnInit {

  @Input() id: string;
  item: RegistrationtypeModel;
  @Input() IsPopup: boolean = false;
  @Input() newText: string;

  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('patientregistrationfeature', { static: false })
  public patientregistrationfeature: RegistrationfeatureComponent;
  @ViewChild('regCategoryDDL', { static: false })
  public regCategoryComponent: MatSelectComponent;
  @ViewChild('facilitytypeDDL', { static: false })
  public facilityComponent: MatSelectComponent;

  @ViewChild('patientQueueDetails', { static: false })
  public patientQueueDetails: PatienttypeComponent;

  @ViewChild('patientRegistrationFee', { static: false })
  public patientRegistrationFee: RegistrationfeeComponent;

  formGroup = new FormGroup({
    FacilityType: new FormControl("", Validators.required),
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    RegCategory: new FormControl("", Validators.required),
    Status: new FormControl(null),
    patientQueueMaster: new FormGroup({
      QuotaQueueQuotaType: new FormControl(null),
      QuotaQueueQuotaValue: new FormControl(null)
    }),
  });
  patientQueueMasterformGroup: FormGroup;


  submitted = false;
  module: string = "REGISTRATION_TYPE";
  @Output() closeModal = new EventEmitter<any>();
  registrationtypelable: string;
  screenParameterslable: string;
  queueQuotalable: string;
  feeconfigurationlable: string;
  constructor(private registrationtypeService: RegistrationtypeService,
    private router: Router,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private dashboardSharedService: dashboardSharedService,
    private sharedService: SharedService,
    public commonmethod: CommonMethod) {
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      this.save(event);
    }
    if (event.altKey && event.shiftKey && event.key === 'X') {
      event.preventDefault();
      this.onBackClick();
    }
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    }
  }
  step = 0;
  get f() {
    return this.formGroup.controls;
  }

  /** Keep `formGroup` and gc-mat-select state aligned with `item` after async loads. */
  private patchFormFromItem(): void {
    if (!this.item || !this.formGroup) {
      return;
    }
    const patch: Record<string, unknown> = {};
    if (this.item.facilityId) {
      patch["FacilityType"] = this.item.facilityId;
    }
    if (this.item.code != null && this.item.code !== "") {
      patch["Code"] = this.item.code;
    }
    if (this.item.name != null) {
      patch["Name"] = this.item.name;
    }
    if (this.item.regCategory) {
      patch["RegCategory"] = this.item.regCategory;
    }
    if (this.item.status) {
      patch["Status"] = this.item.status;
    }
    this.formGroup.patchValue(patch, { emitEvent: false });

    if (this.facilityComponent && this.item.facilityId) {
      this.facilityComponent.selected = this.item.facilityId;
    }
    if (this.regCategoryComponent && this.item.regCategory) {
      this.regCategoryComponent.selected = this.item.regCategory;
    }
  }

  ngOnInit() {
    this.registrationtypelable = this.translationService.translate("RegistrationTypelist.RegistrationType");
    this.screenParameterslable = this.translationService.translate("RegistrationTypelist.screenParameters");
    this.queueQuotalable = this.translationService.translate("RegistrationTypelist.queueQuota");
    this.feeconfigurationlable = this.translationService.translate("RegistrationTypelist.feeconfiguration");


    this.patientQueueMasterformGroup = this.formGroup.controls['patientQueueMaster'] as FormGroup;
    // this.route.params.subscribe((params) => {
    // var id = params["id"];	 
    if (this.id) {
      this.registrationtypeService.getRegistrationtype(this.id).then(
        (response) => {
          this.item = response;

          if (this.item.registrationParamInfoDetail.length == 0) {
            this.bindFeatureData();
          }
          else {
            this.registrationtypeService.fetch_Enum("PatientRegistrationFeature").then((responseReg) => {
              this.item.registrationParamInfoDetail.forEach(((element: RegistrationparaminfodetailModel) => {
                if (element.enable)
                  element.enableDisplay = "True";
                else
                  element.enableDisplay = "False";

                if (element.expand)
                  element.expandDisplay = "True";
                else
                  element.expandDisplay = "False";

                const parentName = responseReg.find(
                  (x) => x.id === element.patientRegistrationFeature
                );
                if (parentName) {
                  element.patientRegistrationFeatureDisplay = parentName.displayName;
                }
              })
              );
            });
          }

          if (response.patientQueueMaster == null) {
            this.item.patientQueueMaster = new PatientqueuemasterModel();
          }
          if (response.patientRegistrationFee == null) {
            this.item.patientRegistrationFee = new PatientregistrationfeeModel();
          }

          this.item.facilityId = response.facilityId;

          Promise.all([
            this.dashboardSharedService.getregfacilitylist("", "").then((facRes: any) => {
              if (this.facilityComponent) {
                this.facilityComponent.setDataSource(facRes.value);
                this.facilityComponent.selected = this.item.facilityId;
                this.facilityComponent.refresh();
              }
            }),
            this.registrationtypeService.fetch_Enum("RegistrationCategory").then((catEnum) => {
              if (this.regCategoryComponent) {
                this.regCategoryComponent.setDataSource(catEnum);
                this.regCategoryComponent.selected = this.item.regCategory;
                this.regCategoryComponent.refresh();
              }
            }),
          ]).then(() => {
            setTimeout(() => this.patchFormFromItem(), 0);
          });
        });
    } else {
      this.item = new RegistrationtypeModel();
      this.item.status = "ACTIVE";
      this.item.patientQueueMaster = new PatientqueuemasterModel();
      this.item.patientRegistrationFee = new PatientregistrationfeeModel();
      if (this.newText) {
        this.item.name = this.newText;
      }
      const userId = this.commonmethod.getTokenValue("UserId");
      const defaultCategoryId = "GEENRALCATEGORY";
      this.item.regCategory = defaultCategoryId;

      Promise.all([
        this.dashboardSharedService.getregfacilitylist("", "").then((facRes: any) => {
          if (this.facilityComponent) {
            this.facilityComponent.setDataSource(facRes.value);
          }
        }),
        this.dashboardSharedService.getSystemSetting(userId).then((sys) => {
          this.item.facilityId = sys?.facilityId;
        }),
        this.registrationtypeService.fetch_Enum("RegistrationCategory").then((catEnum) => {
          if (this.regCategoryComponent) {
            this.regCategoryComponent.setDataSource(catEnum);
            this.regCategoryComponent.selected = defaultCategoryId;
            this.regCategoryComponent.refresh();
          }
        }),
      ]).then(() => {
        setTimeout(() => this.patchFormFromItem(), 0);
      });

      this.bindFeatureData();
    }
    // });

  }
  bindFeatureData() {
    this.registrationtypeService.fetch_Enum("PatientRegistrationFeature").then((response) => {
      if (response != null) {
        for (var i = 0; i < response.length; i++) {
          var featuredata = new RegistrationparaminfodetailModel();
          featuredata.patientRegistrationFeature = response[i].id;
          featuredata.patientRegistrationFeatureDisplay = response[i].displayName;

          featuredata.enableDisplay = "True";
          featuredata.expandDisplay = "True";
          featuredata.enable = true;
          featuredata.expand = true;
          featuredata.applicableVisitType = "OPIP";
          featuredata.srno = i + 1;
          this.item.registrationParamInfoDetail.push(featuredata);
        }
        this.patientregistrationfeature.refreshData();
      }
    });
  }

  onfacilityTypeSelectedChange(event) {
    this.item.facilityId = event;
    this.formGroup.get("FacilityType")?.patchValue(event ?? "", { emitEvent: false });
  }
  onregCategorySelectedChange(event) {
    this.item.regCategory = event;
    this.formGroup.get("RegCategory")?.patchValue(event ?? "", { emitEvent: false });
  }
  onStatusChange(status) {
    this.item.status = status;
    this.formGroup.get("Status")?.patchValue(status ?? null, { emitEvent: false });
  }
  onCodeChange(code) {
    this.item.code = code;
  }
  onchargeRegistrationChange(item) {
    this.item.chargeRegistrationFee = !item.chargeRegistrationFee;
  }

  // onchangeisdefualt(item) {
  //   this.item.isdefualt = !item.isdefualt;
  // }

  // public async onchangeisdefualt(event) {
  // console.log("Checkbox value : ", event);
  // console.log("Checkbox Current value : ", (event.target as HTMLInputElement).checked);

  // if ((event.target as HTMLInputElement).checked) {
  //   Swal.fire({
  //     title: 'Warning',
  //     text: 'This Registration Type will become the default registration type and will override the default registration type',
  //     icon: 'warning',
  //     showCancelButton: true,
  //     confirmButtonText: 'Ok',
  //     cancelButtonText: 'Cancel',
  //     confirmButtonColor: '#d33',
  //     cancelButtonColor: '#3085d6'
  //   }).then((result) => {
  //     if(result.isConfirmed) {
  //       this.item.isdefualt = true;
  //     }
  //     if(result.isDismissed) {
  //       this.item.isdefualt = false;
  //     }
  //     console.log("Currenlt Checkbox value : ", this.item.isdefualt);
  //   });
  // } else {
  //   this.item.isdefualt = false;
  // }


  //   if ((event.target as HTMLInputElement).checked) {
  //     var result = await this.commonmethod.SwalWithOkCancel(
  //       this.translationService.translate("RegistrationType.IsDefaultConfirmMessage"),
  //       this.translationService.translate("Swal.cancelButtonText"),
  //       this.translationService.translate("Swal.updateconfirmButtonText")
  //     );
  //     if(result === "ok") {
  //       this.item.isdefualt = true;

  //     } else if(result === "cancel") {
  //       this.item.isdefualt = false;
  //     }
  //   } else {
  //     this.item.isdefualt = false;
  //   }


  // }

  onrenewalRegistrationChange(item) {
    this.item.renewalRegistrationFee = !item.renewalRegistrationFee;
  }
  oncardReprintFeeChange(item) {
    this.item.cardReprintFee = !item.cardReprintFee;
  }
  onqueueManagementChange(item) {
    this.item.queuemanagementApplicable = !item.queuemanagementApplicable;
  }
  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {

      {
        this.formGroup.markAllAsTouched();

        this.item.registrationParamInfoDetail.forEach(((element: RegistrationparaminfodetailModel) => {
          if (element.enableDisplay == "True")
            element.enable = true;
          else
            element.enable = false;

          if (element.expandDisplay == "True")
            element.expand = true;
          else
            element.expand = false;
        })
        );
        this.item.patientQueueDetails = this.patientQueueDetails.getData();
        this.item.patientQueueMaster = this.patientQueueDetails.item;
        this.item.patientRegistrationFee = this.patientRegistrationFee.item;
        this.item.registrationParamInfoDetail = this.patientregistrationfeature.getData();
        this.item.patientRegistrationFeeDetail = this.patientRegistrationFee.getFeeData();
        this.item.patientRegistrationRenewalDetail = this.patientRegistrationFee.getRenewalData();
        this.item.patientRegistrationReprintDetail = this.patientRegistrationFee.getReprintData();


        this.submitted = true;
        if (this.formGroup.invalid) {
          (button as HTMLElement).removeAttribute('disabled');
          (button as HTMLElement).removeAttribute('disabled');
          return;
        }

        var postItem: any = this.item;
        if (this.item.id) {
          this.registrationtypeService.update(postItem).then((response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
            (rejected: RejectedResponse) => {
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            });
        } else {
          this.registrationtypeService.create(postItem).then((response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            if (this.IsPopup) {
              this.callBackfn.emit(response);
            } else {
              (button as HTMLElement).removeAttribute('disabled');
              this.backToList();
            }
          },
            (rejected: RejectedResponse) => {
              (button as HTMLElement).removeAttribute('disabled');
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            });
        }
      }
    }

    catch (error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }




  onReset() {
    this.submitted = false;
    this.formGroup.reset();
  }
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    // this.router.navigate(["patient/registration-types"]);
    this.closeModal.emit();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}

