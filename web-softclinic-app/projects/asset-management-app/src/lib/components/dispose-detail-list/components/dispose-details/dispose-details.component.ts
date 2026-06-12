import { DisposeDetailService } from "./../../../../services/dispose-detail.service";
import { AssetRegistrationService } from "./../../../../services/asset-registration.service";
import { Component, HostListener, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import {
  FormValidationService,
  ResourceTranslationService,
  CommonMethod,
  MatSelectComponent,
} from "pck-general-components";
import { AssetDTO } from "../../../../models/assetList.model";
import jwt_decode from "jwt-decode";
import moment from "moment";
import { SharedService } from "../../../../services/shared.service";
import { SwalLoaderUtility } from "../../../../utilities/swal-loader-utility";
import { UserPreferenceValidationService } from "common-service-app";
@Component({
  selector: "asset-dispose-details",
  templateUrl: "./dispose-details.component.html",
  styleUrls: ["./dispose-details.component.css"],
})
export class DisposeDetailsComponent {
  disposeDetailsForm: FormGroup;
  disposeDetailId: string = "";
  currentDepartmentList = [];
  departmentList = [];
  authorizedByList = [];
  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };
  assetId = "";
  code = "Auto Generated";
  assetlist: any = [];
  userId = "";
  facilityData: any = [];
  item: any = {};

  @ViewChild("departmentlist")
  public departmentlistComponent: MatSelectComponent;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private assetRegistrationService: AssetRegistrationService,
    private sharedService: SharedService,
    private disposeDetailService: DisposeDetailService,
    private ValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private userPrefValidation: UserPreferenceValidationService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.disposeDetailId = this.route.snapshot.paramMap.get("id")!;
    this.item.userId = this.commonmethod.getTokenValue("UserId");
    this.getDropdownData();
    this.getFacility();
  }

  initForm() {
    this.disposeDetailsForm = this.fb.group({
      id: [""],
      name: [""],
      Status: ["ACTIVE"],
      code: ["Auto Generated"],
      tenantId: [""],
      transactionNo: ["", Validators.required],
      assetId: ["", Validators.required],
      transactionDate: ["", Validators.required],
      disposedFlag: ["Disposed"],
      disposalType: [""],
      disposalValue: [0, Validators.required],
      authorizationDate: ["", Validators.required],
      authorizedBy: [""],
      effectiveDisposeDate: ["", Validators.required],
      remark: [""],
      disposalDocumentId: [""],
      facilityId: ["", Validators.required],
      currentDepartmentId: ["", Validators.required],
    });
    const token = localStorage.getItem("access_token");
    const decoded: any = jwt_decode(token);
    this.userId = decoded.UserId;
    setTimeout(() => {
      this.disposeDetailsForm.patchValue({ authorizedBy: decoded.idp });
    }, 10);

    this.disposeDetailsForm.get("authorizedBy")?.disable();
  }

  getFacility() {
    if (this.item.userId) {
      this.commonmethod
        .getFacilityUserRole(this.item.userId)
        .then(async (response) => {
          if (response) {
            this.facilityData = response.map((item) => ({
              id: item.id,
              displayName: item.name || item.displayName || item.facilityName,
              name: item.name || item.displayName || item.facilityName,
            }));
            this.setUserPreferences();
          }
        });
    }
  }

  setUserPreferences() {
    if (this.item.userId && !this.disposeDetailId) {
      this.sharedService
        .getSystemSetting(this.item.userId)
        .then((userPrefs) => {
          if (userPrefs) {
            if (userPrefs.facilityId) {
              this.disposeDetailsForm.patchValue({
                facilityId: userPrefs.facilityId,
              });
              this.item.facilityId = userPrefs.facilityId;
              this.getDepartment(userPrefs.facilityId).then((response) => {
                if (this.userPrefValidation.isValid("department", userPrefs.departmentId, this.departmentList)) {
                  setTimeout(() => {
                    this.item.departmentId = userPrefs.departmentId;
                    this.disposeDetailsForm.patchValue({
                      currentDepartmentId: userPrefs.departmentId,
                    });
                    if (this.departmentlistComponent) {
                      this.departmentlistComponent.selected =
                        userPrefs.departmentId;
                      this.departmentlistComponent.setDataSource(
                        this.departmentList
                      );
                    }
                  }, 200);
                }
              });
            }
          }
        })
        .catch((error) => {
          console.error("Error fetching user preferences:", error);
        });
    }
  }

  facilitySelection(event: any) {
    const facilityId = event;
    this.item.facilityId = facilityId;
    this.disposeDetailsForm.patchValue({ facilityId: facilityId });

    // Reset department when facility changes
    this.disposeDetailsForm.patchValue({ currentDepartmentId: "" });
    this.departmentList = [];
    this.currentDepartmentList = [];

    if (facilityId) {
      this.getDepartment(facilityId);
    }
  }

  async getDepartment(facilityId: string) {
    try {
      const response: any = await this.commonmethod.getDepartment(facilityId);
      if (response?.value && response.value.length > 0) {
        this.departmentList = response.value;
        this.currentDepartmentList = response.value;
        if (this.departmentlistComponent) {
          this.departmentlistComponent.setDataSource(this.departmentList);
        }
      } else {
        this.departmentList = [];
        this.currentDepartmentList = [];
      }
      return response;
    } catch (error) {
      console.error("Error fetching departments:", error);
      this.departmentList = [];
      this.currentDepartmentList = [];
      return null;
    }
  }

  getDropdownData() {
    SwalLoaderUtility.showLoader();

    if (this.disposeDetailId) {
      this.loadAssetTransferData();
    }
    SwalLoaderUtility.hideLoader();
  }

  loadAssetTransferData() {
    SwalLoaderUtility.showLoader();

    this.disposeDetailService
      .getAssetDisposal(this.disposeDetailId)
      .then(async (res) => {
        this.code = res.body?.code;
        this.userId = res.body?.authorizedBy;
        this.assetId = res.body?.assetId;
        const updateFormData = res.body;
        updateFormData.transactionDate = this.converDateToISO(
          updateFormData.transactionDate
        );
        updateFormData.authorizationDate = this.converDateToISO(
          updateFormData.authorizationDate
        );
        updateFormData.effectiveDisposeDate = this.converDateToISO(
          updateFormData.effectiveDisposeDate
        );

        updateFormData.Status =
          updateFormData.status?.toUpperCase() || "ACTIVE";
        updateFormData.authorizedBy = updateFormData?.authorizedByUserName;

        if (updateFormData.facilityId) {
          this.item.facilityId = updateFormData.facilityId;
          await this.getDepartment(updateFormData.facilityId);
          this.item.departmentId = updateFormData.currentDepartmentId;
        }

        this.disposeDetailsForm.patchValue(updateFormData);
        SwalLoaderUtility.hideLoader();
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
      });
  }

  setStatus(event: any) {}

  onItemSelect(event) {}

  onSelectionChange(event: any, fieldtext: string) {}

  CallBackVehicleInfo(event) {
    this.assetDTO = event;
    if (!this.assetDTO?.id) return;
    SwalLoaderUtility.showLoader();
    this.assetRegistrationService
      .getAssetRegistrationById(this.assetDTO.id)
      .then((response: any) => {
        this.assetlist = [
          {
            id: response?.body?.id,
            displayName: response?.body?.code,
            name: response?.body?.code,
          },
        ];
        this.disposeDetailsForm.get("assetId")?.enable();
        this.disposeDetailsForm.patchValue({ assetId: response?.body?.id });
        this.disposeDetailsForm.patchValue({ name: response?.body?.name });
        this.disposeDetailsForm.get("name")?.disable();
        this.disposeDetailsForm.get("assetId")?.disable();
        // Data will be loaded by history component
        SwalLoaderUtility.hideLoader();
      })
      .catch((error) => {
        SwalLoaderUtility.hideLoader();
      });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save();
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      const searchInput = document.querySelector<HTMLInputElement>('asset-info-search input[type="search"]');
      if (searchInput) { searchInput.focus(); searchInput.select(); }
    }
  }

  save() {
    this.disposeDetailsForm.get("name")?.enable();
    this.disposeDetailsForm.get("assetId")?.enable();
    this.disposeDetailsForm.get("authorizedBy")?.enable();
    if (this.disposeDetailsForm.invalid || !this.assetDTO?.id) {
      this.disposeDetailsForm.markAllAsTouched();
      this.disposeDetailsForm.get("name")?.disable();
      this.disposeDetailsForm.get("assetId")?.disable();
      this.disposeDetailsForm.get("authorizedBy")?.disable();
      if (!this.assetDTO?.id)
        this.ValidationService.showFailerToast(
          this.translationService.translate("AMCDetails.validationMsg")
        );
      return;
    }

    if (this.disposeDetailId) {
      this.updatedisposeDetails();
    } else {
      this.createdisposeDetails();
    }
  }

  createdisposeDetails() {
    SwalLoaderUtility.showLoader();
    const formValue = this.disposeDetailsForm.getRawValue();
    const statusValue =
      typeof formValue.Status === "boolean"
        ? formValue.Status
          ? "ACTIVE"
          : "INACTIVE"
        : formValue.Status;
    const payload = {
      ...formValue,
      transactionDate: this.convertDate(formValue.transactionDate),
      authorizationDate: this.convertDate(formValue.authorizationDate),
      effectiveDisposeDate: this.convertDate(formValue.effectiveDisposeDate),
      authorizedBy: this.userId,
      disposalDocumentId: "00000000-0000-0000-0000-000000000000",
      Status: statusValue,
      activestatus: statusValue === "ACTIVE",
    };
    delete payload.Code;
    delete payload.id;
    delete payload.tenantId;
    delete payload.name;

    this.disposeDetailService
      .saveAssetDisposal(payload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/dispose-details"]);
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
        this.ValidationService.showFailerToast(err?.title);
        console.error("Error in Asset Registration:", err);
      });
  }

  convertDate(date: string): string | null {
    if (date && date !== "") {
      const momentDate = ((moment as any).default || moment)(
        date,
        ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", moment.ISO_8601],
        true
      );
      if (momentDate.isValid()) {
        return momentDate.utc(true).toISOString();
      }
    }
    return null;
  }

  converDateToISO(dateStr: string) {
    if (dateStr) {
      const momentDate = ((moment as any).default || moment)(dateStr);
      if (momentDate.isValid()) {
        return momentDate.format("DD/MM/YYYY");
      }
    }
    return "";
  }

  updatedisposeDetails() {
    // SwalLoaderUtility.showLoader();
    const formValue = this.disposeDetailsForm.getRawValue();
    const statusValue =
      typeof formValue.Status === "boolean"
        ? formValue.Status
          ? "ACTIVE"
          : "INACTIVE"
        : formValue.Status;
    const payload = {
      ...formValue,
      transactionDate: this.convertDate(formValue.transactionDate),
      authorizationDate: this.convertDate(formValue.authorizationDate),
      effectiveDisposeDate: this.convertDate(formValue.effectiveDisposeDate),
      authorizedBy: this.userId,
      disposalDocumentId: "00000000-0000-0000-0000-000000000000",
      Status: statusValue,
      activestatus: statusValue === "ACTIVE",
    };
    delete payload.Code;
    delete payload.name;

    this.disposeDetailService
      .updateAssetDisposal(this.disposeDetailId, payload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        //  SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/dispose-details"]);
      })
      .catch((err) => {
        // SwalLoaderUtility.hideLoader();
        this.ValidationService.showFailerToast(err?.title);
        console.error("Error in Asset Registration:", err);
      });
  }

  clearForm() {
    const formValue = this.disposeDetailsForm.getRawValue();
    let preservedValues = {};
    if (formValue.id && formValue.tenantId) {
      preservedValues = {
        id: formValue.id,
        tenantId: formValue.tenantId,
      };
    }
    this.disposeDetailsForm.reset();
    const token = localStorage.getItem("access_token");
    const decoded: any = jwt_decode(token);
    this.userId = decoded.UserId;
    this.disposeDetailsForm.patchValue({
      Status: "ACTIVE",
      authorizedBy: decoded.idp,
      disposedFlag: "Disposed",
      ...preservedValues,
    });
    this.assetDTO = {
      name: "",
      id: "",
      displayName: "",
      code: "",
    };
  }

  onBackClick() {
    this.router.navigate(["/asset/dispose-details"]);
  }
}
