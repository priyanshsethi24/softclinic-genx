import { AMCDetailService } from "./../../../../services/amcdetail.service";
import { ChangeDetectorRef, Component, HostListener } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import {
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { ActivatedRoute, Router } from "@angular/router";
import { AssetDTO } from "../../../../models/assetList.model";
import { AssetInfoSearchComponent } from "../../../commonComponent/asset-info-search/asset-info-search.component";
import Swal from "sweetalert2";
import { AssetRegistrationService } from "../../../../services/asset-registration.service";
import { SharedService } from "../../../../services/shared.service";
import moment from "moment";
import { InventoryService } from "../../../../services/inventory.service";
import { SwalLoaderUtility } from "../../../../utilities/swal-loader-utility";

@Component({
  selector: "asset-amcdetails",
  templateUrl: "./amcdetails.component.html",
  styleUrls: ["./amcdetails.component.css"],
})
export class AMCDetailsComponent {
  AMCDetailsForm: FormGroup;
  serviceAgentList = [];
  amcTypeList = [];
  yearlyGuaranteedUptimeUnitList = [];
  yearlyMaxDownTimeUnitList = [];
  maintenanceTypeList = [];
  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };
  assetId = "";
  code = "Auto Generated";
  amcDetailId = "";
  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private assetRegistrationService: AssetRegistrationService,
    private sharedService: SharedService,
    private amcDetailService: AMCDetailService,
    private ValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private inventoryService: InventoryService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.amcDetailId = this.route.snapshot.paramMap.get("id")!;
    this.getDropdownData();
  }

  initForm() {
    this.AMCDetailsForm = this.fb.group({
      amcContractNo: [""],
      amcContractDate: [""],
      serviceAgentId: [""],
      Status: ["ACTIVE"],
      amcReference: [""],
      amcValue: [""],
      visitCharges: [0],
      amcTypeId: [""],
      amcStartDate: [""],
      amcEndDate: [""],
      yearlyGuaranteedUptimeUnitId: [""],
      yearlyGuaranteedUptimeValue: [0],
      yearlyMaxDownTimeUnitId: [""],
      yearlyMaxDownTimeValue: [0],
      lastMaintenanceDate: [""],
      maintenanceTypeId: [""],
      amcNote: [""],
      amcTermsAndConditions: [""],
      id: [""],
      Code: ["Auto Generated"],
      tenantId: [""],
      assetId: [""],
    });
  }

  getDropdownData() {
    // SwalLoaderUtility.showLoader(
    //   "Loading data...",
    //   "Please wait while we fetch the records"
    // );

    const getAssetStaticgeneralmaster =
      this.sharedService.getstaticgeneralmasterlistbyids([
        "c9a63959-02e5-48b3-b3f7-c991d5bd24aa",
      ]);
    const getVendors = this.inventoryService.getManufacturervendors(
      "vendorType eq 'VENDOR'",
      "id,name,displayName,code"
    );

    const getMaintenanceStaticgeneralmaster =
      this.sharedService.getMaintenanceStaticgeneralmasterlistbyIds([
        "7b921ec8-b1d3-4b3c-9b4f-8eb3d0b3cb62",
      ]);

    Promise.all([
      getAssetStaticgeneralmaster,
      getVendors,
      getMaintenanceStaticgeneralmaster,
    ])
      .then((response: any) => {
        if (response[0] && response[0].length > 0) {
          response[0].forEach((element, index) => {
            if (index === 0 && element?.staticGeneralMaster) {
              this.amcTypeList = element.staticGeneralMaster.map((item) => ({
                id: item.id,
                name: item.value,
                displayName: item.value,
              }));
            }
          });
        }
        if (response[1]?.value?.length > 0) {
          this.serviceAgentList = response[1]?.value.map((item) => ({
            id: item.id,
            name: item.name,
            displayName: item.displayName || item.name,
          }));
          this.cdr.detectChanges();
        }
        if (response[2] && response[2].length > 0) {
          response[2].forEach((element, index) => {
            if (index === 0 && element?.staticGeneralMaster) {
              this.maintenanceTypeList = element.staticGeneralMaster.map((item) => ({
                id: item.id,
                name: item.value,
                displayName: item.value,
              }));
            }
          });
        }
        if (this.amcDetailId) {
          this.loadAMCDetailsData();
        } else {
          SwalLoaderUtility.hideLoader();
        }
      })
      .catch((err) => {
        // console.error("Error exporting authorization records", );
        SwalLoaderUtility.hideLoader();
      });
  }

  loadAMCDetailsData() {
    // SwalLoaderUtility.showLoader("Loading AMC details...", "Please wait");

    this.amcDetailService
      .getAMCDetailsById(this.amcDetailId)
      .then((res) => {
        const formValues = res?.body;
        formValues.amcContractDate = this.converDateToISO(
          formValues.amcContractDate
        );
        formValues.amcStartDate = this.converDateToISO(formValues.amcStartDate);
        formValues.amcEndDate = this.converDateToISO(formValues.amcEndDate);
        formValues.lastMaintenanceDate = this.converDateToISO(
          formValues.lastMaintenanceDate
        );
        formValues.Status = formValues?.status?.toUpperCase() || "ACTIVE";
        this.AMCDetailsForm.patchValue(formValues);
        this.assetId = formValues?.assetId;
        this.code = formValues?.code;
        // SwalLoaderUtility.hideLoader();
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
        this.ValidationService.showFailerToast(err?.title);
        console.error("Error in Asset Registration:", err);
      });
  }

  setStatus(newStatus: string) {
    this.AMCDetailsForm.patchValue({ Status: newStatus });
  }

  onItemSelect(event) { }

  onSelectionChange(event: any, fieldtext: string) { }

  CallBackVehicleInfo(event) {
    this.assetDTO = event;
    if (!this.assetDTO?.id) return;
    // SwalLoaderUtility.showLoader("Loading asset...", "Please wait");
    // this.assetRegistrationService
    //   .getAssetRegistrationById(this.assetDTO.id)
    //   .then((response: any) => {
    //     // this.assetlist = [
    //     //   {
    //     //     id: response?.body?.id,
    //     //     displayName: response?.body?.code,
    //     //     name: response?.body?.code,
    //     //   },
    //     // ];
    //     // this.AMCDetailsForm.get("assetId")?.enable();
    //     // this.disposeDetailsForm.patchValue({ assetId: response?.body?.id });
    //     // this.disposeDetailsForm.patchValue({ name: response?.body?.name });
    //     // this.disposeDetailsForm.get("name")?.disable();
    //     // this.disposeDetailsForm.get("assetId")?.disable();
    //     // this.prepareDataSource();
    //     SwalLoaderUtility.hideLoader();
    //   })
    //   .catch((error) => {
    //     SwalLoaderUtility.hideLoader();
    //   });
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
    if (this.AMCDetailsForm.invalid || !this.assetDTO?.id) {
      this.AMCDetailsForm.markAllAsTouched();
      if (!this.assetDTO?.id)
        this.ValidationService.showFailerToast(
          this.translationService.translate("AMCDetails.validationMsg")
        );
      return;
    }

    if (this.amcDetailId) {
      this.updateAMCDetails();
    } else {
      this.createAMCDetails();
    }
  }

  createAMCDetails() {
    SwalLoaderUtility.showLoader("Saving AMC details...", "Please wait");
    const formValue = this.AMCDetailsForm.getRawValue();
    const statusValue =
      typeof formValue.Status === "boolean"
        ? formValue.Status
          ? "ACTIVE"
          : "INACTIVE"
        : formValue.Status;
    const payload = {
      ...formValue,
      amcContractDate: this.convertDate(formValue.amcContractDate),
      amcStartDate: this.convertDate(formValue.amcStartDate),
      amcEndDate: this.convertDate(formValue.amcEndDate),
      lastMaintenanceDate: this.convertDate(formValue.lastMaintenanceDate),
      assetId: this.assetDTO.id,
      maintenanceTypeId:
        formValue?.maintenanceTypeId || "00000000-0000-0000-0000-000000000000",
      serviceAgentId:
        formValue?.serviceAgentId || "00000000-0000-0000-0000-000000000000",
      yearlyGuaranteedUptimeUnitId:
        formValue?.yearlyGuaranteedUptimeUnitId ||
        "00000000-0000-0000-0000-000000000000",
      yearlyMaxDownTimeUnitId:
        formValue?.yearlyMaxDownTimeUnitId ||
        "00000000-0000-0000-0000-000000000000",
      code: this.code,
      Status: statusValue,
      activestatus: statusValue === "ACTIVE",
    };
    delete payload.Code;
    delete payload.id;
    delete payload.tenantId;

    this.amcDetailService
      .saveAMCDetails(payload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/AMC-details"]);
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
        this.ValidationService.showFailerToast(err?.message);
        console.error("Error in Asset Registration:", err);
      });
  }

  updateAMCDetails() {
    // SwalLoaderUtility.showLoader("Updating AMC details...", "Please wait");
    const formValue = this.AMCDetailsForm.getRawValue();
    const statusValue =
      typeof formValue.Status === "boolean"
        ? formValue.Status
          ? "ACTIVE"
          : "INACTIVE"
        : formValue.Status;
    const payload = {
      ...formValue,
      amcContractDate: this.convertDate(formValue.amcContractDate),
      amcStartDate: this.convertDate(formValue.amcStartDate),
      amcEndDate: this.convertDate(formValue.amcEndDate),
      lastMaintenanceDate: this.convertDate(formValue.lastMaintenanceDate),
      assetId: this.assetDTO.id,
      maintenanceTypeId:
        formValue?.maintenanceTypeId || "00000000-0000-0000-0000-000000000000",
      serviceAgentId:
        formValue?.serviceAgentId || "00000000-0000-0000-0000-000000000000",
      yearlyGuaranteedUptimeUnitId:
        formValue?.yearlyGuaranteedUptimeUnitId ||
        "00000000-0000-0000-0000-000000000000",
      yearlyMaxDownTimeUnitId:
        formValue?.yearlyMaxDownTimeUnitId ||
        "00000000-0000-0000-0000-000000000000",
      code: this.code,
      Status: statusValue,
      activestatus: statusValue === "ACTIVE",
    };
    delete payload.Code;

    this.amcDetailService
      .updateAMCDetails(this.amcDetailId, payload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        // SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/AMC-details"]);
      })
      .catch((err) => {
        // SwalLoaderUtility.hideLoader();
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

  clearForm() {
    const formValue = this.AMCDetailsForm.getRawValue();
    let preservedValues = {};
    if (formValue.id && formValue.tenantId) {
      preservedValues = {
        id: formValue.id,
        tenantId: formValue.tenantId,
      };
    }
    this.AMCDetailsForm.reset();
    this.AMCDetailsForm.patchValue({ Status: "ACTIVE", ...preservedValues });
    this.assetDTO = {
      name: "",
      id: "",
      displayName: "",
      code: "",
    };
  }

  onBackClick() {
    this.router.navigate(["/asset/AMC-details"]);
  }
}
