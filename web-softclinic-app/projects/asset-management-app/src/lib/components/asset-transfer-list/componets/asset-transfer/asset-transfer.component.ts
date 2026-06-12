import { ErrorResponse } from "pck-api";
import { AssetRegistrationService } from "./../../../../services/asset-registration.service";
import { AssetTransferService } from "./../../../../services/asset-transfer.service";
import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import {
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableComponent,
  TextColumnComponent,
} from "pck-general-components";
import { AssetDTO } from "../../../../models/assetList.model";
import Swal from "sweetalert2";
import { VehicleService } from "../../../../services/vehicle.service";
import moment from "moment";
import jwt_decode from "jwt-decode";
import { SharedService } from "../../../../services/shared.service";
import { SwalLoaderUtility } from "../../../../utilities/swal-loader-utility";
import { UserPreferenceValidationService } from "common-service-app";

@Component({
  selector: "asset-asset-transfer",
  templateUrl: "./asset-transfer.component.html",
  styleUrls: ["./asset-transfer.component.css"],
})
export class AssetTransferComponent implements OnInit {
  @ViewChild("departmentlist") public departmentlistComponent: MatSelectComponent;
  assetTransferForm: FormGroup;
  assetlist: any = [];

  filteredNewDepartmentList: any = [];
  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };

  code = "Auto Generated";
  assetTransferId = "";
  userId = "";
  tenantId = "";
  assetId = "";
  item: any = {};
  facilityData: any = [];
  currentLocationList: any = [];
  departmentList = [];
  newDepartmentList: any = [];
  newFacilityList: any = [];
  newLocationList: any = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private assetTransferService: AssetTransferService,
    private assetRegistrationService: AssetRegistrationService,
    private vehicleservice: VehicleService,
    private ValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    public sharedService: SharedService,
    private userPrefValidation: UserPreferenceValidationService
  ) { }

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      this.assetTransferId = params.get("id");
    });
    this.item.userId = this.commonmethod.getTokenValue("UserId");
    this.initForm();
    this.getDropdownData();
  }

  initForm() {
    this.assetTransferForm = this.fb.group({
      id: [""],
      tenantId: [""],
      Code: ["Auto Generated"],
      name: [{ value: "", disabled: true }, Validators.required],
      Status: ["ACTIVE"],
      assetId: [{ value: "", disabled: true }, Validators.required],
      transferDate: ["", Validators.required],
      facilityId: [{ value: "", disabled: true }, Validators.required],
      departmentId: [{ value: "", disabled: true }, Validators.required],
      currentLocationId: [{ value: "", disabled: true }, Validators.required],
      authorizedBy: ["", Validators.required],
      newFacilityId: ["", Validators.required],
      newDepartmentId: ["", Validators.required],
      newLocationId: ["", Validators.required],
      remarks: [""],
      transferDocumentId: [""],
    });
    const token = localStorage.getItem("access_token");
    const decoded: any = jwt_decode(token);
    this.userId = decoded.UserId;
    setTimeout(() => {
      this.assetTransferForm.patchValue({ authorizedBy: decoded.idp });
    }, 10);

    this.assetTransferForm.get("authorizedBy")?.disable();
  }

  getFacility() {
    if (this.item.userId) {
      this.commonmethod
        .getFacilityUserRole(this.item.userId)
        .then(async (response) => {
          if (response) {
            this.facilityData = response;
            this.newFacilityList = response;
          }
        });
    }
  }

  setUserPreferences() {
    if (this.item.userId && !this.assetId) {
      this.sharedService
        .getSystemSetting(this.item.userId)
        .then((userPrefs) => {
          if (userPrefs) {
            if (userPrefs.facilityId) {
              this.assetTransferForm.patchValue({
                facilityId: userPrefs.facilityId,
              });
              this.item.facilityId = userPrefs.facilityId;
              this.getDepartment(userPrefs.facilityId).then((response) => {
                if (this.userPrefValidation.isValid("department", userPrefs.departmentId, this.departmentList)) {
                  setTimeout(() => {
                    this.item.departmentId = userPrefs.departmentId;
                    this.assetTransferForm.patchValue({
                      departmentId: userPrefs.departmentId,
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

  facilitySelection(id: string) {
    this.item.facilityId = id;
    if (this.item.facilityId) {
      this.getDepartment(this.item.facilityId);
    }
  }

  async getDepartment(facilityId: string,) {
    try {
      const response: any = await this.commonmethod.getDepartment(facilityId);
      if (response?.value && response.value.length > 0) {
        this.departmentList = response.value;
        this.newDepartmentList = response.value;
        this.filterNewDepartmentList();
        if (this.departmentlistComponent) {
          this.departmentlistComponent.setDataSource(this.departmentList);
        }
      } else {
        this.departmentList = [];
        this.newDepartmentList = [];
        this.filteredNewDepartmentList = [];
      }
      return response;
    } catch (error) {
      console.error("Error fetching departments:", error);
      this.departmentList = [];
      this.newDepartmentList = [];
      this.filteredNewDepartmentList = [];
      return null;
    }
  }

  getDropdownData() {
    const filter: any = new Filter();
    filter.Page = 1;
    filter.PerPage = 10000;
    SwalLoaderUtility.showLoader();
    this.getFacility();
    if (this.assetTransferId) {
      this.getAssetTransferData();
    } else {
      this.assetTransferForm.get('newDepartmentId').disable();
      this.assetTransferForm.get('newLocationId').disable();
    }
    SwalLoaderUtility.hideLoader();
  }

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
        // this.getDepartment(response?.body?.departmentId, true);
        // this.assetTransferForm.get("name")?.enable();
        if (!this.assetTransferId) {
          const formValue = {
            assetId: response?.body?.id,
            name: response?.body?.name,
            facilityId: response?.body?.facilityId,
            departmentId: response?.body?.departmentId,
            currentLocationId: response?.body?.locationId,
          }
          this.getDepartmentAndSetForm(response?.body?.facilityId, formValue);
        } else {
          const formValue = {
            ...this.item,
            name: response?.body?.name,
          }
          this.getDepartmentAndSetForm(response?.body?.facilityId, formValue);
        }
        SwalLoaderUtility.hideLoader();
      })
      .catch((error) => {
        SwalLoaderUtility.hideLoader();
      });
  }

  getDepartmentAndSetForm(facilityId, formValue) {
    this.getLocation();
    this.commonmethod.getDepartment(facilityId).then(res => {
      this.departmentList = res?.value;
      this.newDepartmentList = res?.value;
      // this.filterNewDepartmentList();
      this.assetTransferForm.patchValue(formValue);
    }).catch(error => {

    })
  }

  getLocation() {
    this.sharedService.getLocationLists("locationTypeId eq 'SPECIFICAREA'", "id,name,displayName,code").then((response: any) => {
      // this.newLocationList = response?.value;
      this.currentLocationList = response?.value;
    })
  }
  onItemSelect(event) { }

  onSelectionChange(event, controlName: string) {
    if (controlName === "departmentId") {
      const selectedId = event?.id || event;
      this.item.departmentId = selectedId;
      this.assetTransferForm.patchValue({ departmentId: selectedId, newDepartmentId: "" });
      this.filterNewDepartmentList();
    } else if (controlName === 'newFacilityId') {
      this.newDepartmentList = [];
      this.newLocationList = [];
      this.assetTransferForm.get('newDepartmentId').reset();
      this.assetTransferForm.get('newLocationId').reset();
      this.assetTransferForm.get('newDepartmentId').enable();
      this.getNewDepartmentList(event?.id);
    } else if (controlName === 'newDepartmentId') {
      this.newLocationList = [];
      this.assetTransferForm.get('newLocationId').reset();
      this.assetTransferForm.get('newLocationId').enable();
      this.getNewLocationList(event?.id);
    }
  }

  async getNewDepartmentList(newFacilityId) {
    this.sharedService.getDepartmentListFacilityId(`facilityId in (${newFacilityId}) and Status eq 'ACTIVE'`, "id,name,displayName,code").then((response: any) => {
      this.newDepartmentList = response?.value || [];
    }).catch(err => {
      this.newDepartmentList = [];
    })
  }

  getNewLocationList(newDepartmentId) {
    this.sharedService.getLocationByDepartmentAndType(newDepartmentId, 'SPECIFICAREA').then((response: any) => {
      this.newLocationList = response || [];
    }).catch(err => {
      this.newLocationList = [];
    })
  }

  setStatus(newStatus: string) {
    this.assetTransferForm.patchValue({ Status: newStatus });
  }

  filterNewDepartmentList() {
    const formData = this.assetTransferForm.getRawValue()
    const selectedDeptId = formData?.departmentId;
    if (selectedDeptId) {
      this.filteredNewDepartmentList = this.newDepartmentList.filter(
        (dept) => dept.id !== selectedDeptId
      );
    } else {
      this.filteredNewDepartmentList = [...this.newDepartmentList];
    }
    console.log('Filtered New Department List:', this.filteredNewDepartmentList);
  }

  getAssetTransferData() {
    SwalLoaderUtility.showLoader();

    this.assetTransferService
      .getAssetTransferById(this.assetTransferId)
      .then(async (res) => {
        this.tenantId = res.body?.tenantId;
        this.code = res.body?.code;
        this.userId = res.body?.authorizedBy;
        this.assetId = res.body?.assetId;
        const updateFormData = res.body;
        this.item = res.body;
        updateFormData.transferDate = this.converDateToISO(
          updateFormData.transferDate
        );
        updateFormData.Status = updateFormData?.Status?.toUpperCase() || "ACTIVE";
        updateFormData.authorizedBy = updateFormData?.authorizedByUserName;

        if (updateFormData.newFacilityId) {
          // this.item.newFacilityId = updateFormData.newFacilityId;
          await this.getNewDepartmentList(updateFormData.newFacilityId);
          this.item.departmentId = updateFormData.departmentId;
        }

        if (updateFormData.newDepartmentId) {
          // this.item.newDepartmentId = updateFormData.newDepartmentId;
          await this.getNewLocationList(updateFormData.newDepartmentId);
          this.item.currentLocationId = updateFormData.currentLocationId;
        }

        this.assetTransferForm.patchValue({
          ...updateFormData,
          id: this.assetTransferId,
          tenantId: this.tenantId,
        });
        console.log('value===>', this.item, this.assetTransferForm.getRawValue());
        SwalLoaderUtility.hideLoader();
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
      });
  }

  clearForm() {
    const formValue = this.assetTransferForm.getRawValue();
    let preservedValues = {};
    if (formValue.id && formValue.tenantId) {
      preservedValues = {
        id: formValue.id,
        tenantId: formValue.tenantId,
      };
    }
    this.assetTransferForm.reset();
    const token = localStorage.getItem("access_token");
    const decoded: any = jwt_decode(token);
    this.userId = decoded.UserId;
    this.assetTransferForm.patchValue({
      Status: "ACTIVE",
      authorizedBy: decoded.idp,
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
    this.router.navigate(["/asset/asset-transfer"]);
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
    const formValue = this.assetTransferForm.getRawValue();
    if (this.assetTransferForm.invalid || !this.assetDTO?.id) {
      if (!this.assetDTO?.id) {
        this.ValidationService.showFailerToast(
          this.translationService.translate("Common.selectAsset")
        );
      }
      this.assetTransferForm.markAllAsTouched();
      return;
    }

    if (formValue?.currentLocationId === formValue?.newLocationId) {
      this.ValidationService.showFailerToast(
        this.translationService.translate("Common.sameLocation")
      );
      return;
    }

    if (this.assetTransferId) {
      this.updateAssetTransfer();
    } else {
      this.createAssetTransfer();
    }
  }

  updateAssetTransfer() {
    SwalLoaderUtility.showLoader();
    const formValue = this.assetTransferForm.getRawValue();
    const statusValue = typeof formValue.Status === 'boolean'
      ? (formValue.Status ? 'ACTIVE' : 'INACTIVE')
      : formValue.Status;
    const payload = {
      ...formValue,
      id: this.assetTransferId,
      transferDate: this.convertDate(formValue.transferDate),
      authorizedBy: this.userId,
      transferDocumentId: "00000000-0000-0000-0000-000000000000",
      tenantId: this.tenantId,
      code: this.code,
      Status: statusValue,
      activestatus: statusValue === "ACTIVE",
    };

    delete payload.Code;
    delete payload.name;

    this.assetTransferService
      .updateAssetTransfer(this.assetTransferId, payload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/asset-transfer"]);
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
        this.ValidationService.showFailerToast(
          this.translationService.translate(
            err?.message || "Common.UpdateFailMsg"
          )
        );
      });
  }

  createAssetTransfer() {
    SwalLoaderUtility.showLoader();
    const formValue = this.assetTransferForm.getRawValue();
    const statusValue = typeof formValue.Status === 'boolean'
      ? (formValue.Status ? 'ACTIVE' : 'INACTIVE')
      : formValue.Status;
    const payload = {
      ...formValue,
      transferDate: this.convertDate(formValue.transferDate),
      authorizedBy: this.userId,
      transferDocumentId: "00000000-0000-0000-0000-000000000000",
      Status: statusValue,
      activestatus: statusValue === "ACTIVE",
    };

    delete payload.id;
    delete payload.tenantId;
    delete payload.name;

    this.assetTransferService
      .saveAssetTransfer(payload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/asset-transfer"]);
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
        dateStr = momentDate.format("DD/MM/YYYY");
        return dateStr;
      }
    }
  }
}
