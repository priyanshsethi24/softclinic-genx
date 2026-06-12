import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import { Component, HostListener, OnInit } from "@angular/core";
import {
  Filter,
  FormValidationService,
  MaskDateInputComponent,
  MaskinputComponent,
  MatTextboxComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { SearchableSelectComponent } from "../../../commonComponent/searchable-select/searchable-select.component";
import { StatusSwitchComponent } from "../../../commonComponent/status-switch/status-switch.component";
import Swal from "sweetalert2";
import { VehicleService } from "../../../../services/vehicle.service";
import { InventoryService } from "../../../../services/inventory.service";
import jwt_decode from "jwt-decode";
import { ActivatedRoute, Router } from "@angular/router";
import moment from "moment";
import { SwalLoaderUtility } from "../../../../utilities/swal-loader-utility";
import { AssetFinancialTransactionService } from "../../../../services/asset-financial-transaction.service";
import { AssetDTO } from "../../../../models/assetList.model";
import { AssetRegistrationService } from "../../../../services/asset-registration.service";
import { Subscription } from "rxjs";

@Component({
  selector: "asset-financial-transaction",
  templateUrl: "./asset-financial-transaction.component.html",
  styleUrls: ["./asset-financial-transaction.component.scss"],
})
export class AssetFinancialTransactionComponent implements OnInit {
  assetFinancialTransactionForm: FormGroup;
  code = "Auto Generated";
  financialTransactionTypeList: any = [];
  serviceAgentList: any = [];
  transactionCountrList: any = [];
  transactionCurrencyList: any = [];
  item: any = {};
  userId: string = "";
  financialTransactionId = "";
  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };
  assetId = "";
  private routeSub: Subscription;

  constructor(
    private fb: FormBuilder,
    private vehicleservice: VehicleService,
    private inventoryService: InventoryService,
    private router: Router,
    private route: ActivatedRoute,
    private assetFinancialTransactionService: AssetFinancialTransactionService,
    private ValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private assetRegistrationService: AssetRegistrationService
  ) {}

  ngOnInit() {
    this.routeSub = this.route.paramMap.subscribe((params) => {
      this.financialTransactionId = params.get("id") || "";
      if (this.financialTransactionId) {
        this.loadFinancialTransaction();
      }
    });
    this.initForm();
    this.getDropdownData();
  }

  initForm() {
    this.assetFinancialTransactionForm = this.fb.group({
      id: [""],
      Code: ["Auto Generated"],
      financialTransactionDate: [""],
      financialTransactionType: [""],
      status: ["ACTIVE"],
      referenceDocumentDate: [""],
      referenceDocumentNo: [""],
      authorityDetails: [""],
      sanctionAmountInr: 0,
      serviceAgentId: [""],
      transactionCountryId: [""],
      transactionCurrencyId: [""],
      amountInTransactionCurrency: 0,
      tenantId: [""],
      // name: [""],
      // displayName: [""],
      assetId: [""],
      quotedAmount: 0,
    });

    const token = localStorage.getItem("access_token");
    const decoded: any = jwt_decode(token);
    this.userId = decoded.UserId;
    setTimeout(() => {
      this.assetFinancialTransactionForm.patchValue({
        authorityDetails: decoded.idp,
      });
    }, 10);
    this.assetFinancialTransactionForm.get("authorityDetails")?.disable();
  }

  getDropdownData() {
    SwalLoaderUtility.showLoader();

    const getVendors = this.vehicleservice.getAllVendors(
      new Filter(),
      "",
      "eb81d9dc-7b01-11ef-b864-0242ac120002"
    );
    const getCountry = this.vehicleservice.getCountryList(new Filter());
    const getCurrency = this.inventoryService.getcurrencylist("", "");

    Promise.all([getVendors, getCountry, getCurrency])
      .then((response: any) => {
        if (response[0] && response[0].body?.length > 0) {
          this.serviceAgentList = response[0].body.map((item) => ({
            id: item.id,
            name: item.name,
            displayName: item.name,
          }));
        }
        if (response[1] && response[1]?.length > 0) {
          this.transactionCountrList = response[1];
        }
        if (response[2] && response[2]?.value?.length > 0) {
          this.transactionCurrencyList = response[2].value;
        }

        if (this.financialTransactionId) {
          this.loadFinancialTransaction();
        }
        SwalLoaderUtility.hideLoader();
      })
      .catch((err) => {
        // console.error("Error exporting authorization records", );
        SwalLoaderUtility.hideLoader();
      });
  }

  CallBackVehicleInfo(event) {
    this.assetDTO = event;
    this.assetFinancialTransactionForm.patchValue({ assetId: event.id });
    // if (!this.assetDTO?.id) return;
    // Swal.fire({
    //   title: "Loading...",
    //   allowOutsideClick: false,
    //   showCancelButton: false,
    //   showConfirmButton: false,
    //   willOpen: () => {
    //     Swal.showLoading();
    //   },
    // });
    // this.assetRegistrationService
    //   .getAssetRegistrationById(this.assetDTO.id)
    //   .then((response: any) => {
    //     Swal.close();
    //   })
    //   .catch((error) => {
    //     Swal.close();
    //   });
  }

  loadFinancialTransaction() {
    this.assetFinancialTransactionService
      .getAssetFinancialTransactionById(this.financialTransactionId)
      .then((res) => {
        const formValues = res?.body;
        formValues.financialTransactionDate = this.converDateToISO(
          formValues.financialTransactionDate
        );
        formValues.referenceDocumentDate = this.converDateToISO(
          formValues.referenceDocumentDate
        );
        formValues.status = formValues?.status.toUpperCase();
        this.assetFinancialTransactionForm.patchValue(formValues);
        this.assetId = formValues?.assetId;
        this.code = formValues?.code;
        this.userId = formValues?.authorityDetails;
        SwalLoaderUtility.hideLoader();
      })
      .catch((err) => {
        this.ValidationService.showFailerToast(
          this.translationService.translate(err?.message)
        );
        SwalLoaderUtility.hideLoader();
      });
  }

  onDateSelect(datevalue, field) {}

  onSelectionChange(event: any, fieldtext: string) {}

  setStatus(newStatus: string) {
    this.assetFinancialTransactionForm.patchValue({ status: newStatus });
  }

  onTextValueChange(field) {}

  clearForm() {
    const formValue = this.assetFinancialTransactionForm.getRawValue();
    let preservedValues = {};
    if (formValue.id && formValue.tenantId) {
      preservedValues = {
        id: formValue.id,
        tenantId: formValue.tenantId,
        authorityDetails: formValue.authorityDetails,
      };
    }

    this.assetFinancialTransactionForm.reset();
    const token = localStorage.getItem("access_token");
    const decoded: any = jwt_decode(token);
    this.userId = decoded.UserId;
    this.assetFinancialTransactionForm.patchValue({
      Code: "Auto Generated",
      status: "ACTIVE",
      authorityDetails: decoded.idp,
      ...preservedValues,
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
    }
  }

  save() {
    this.assetFinancialTransactionForm.get("authorityDetails")?.enable();
    if (this.assetFinancialTransactionForm.invalid || !this.assetDTO?.id) {
      this.assetFinancialTransactionForm.markAllAsTouched();
      this.assetFinancialTransactionForm.get("authorityDetails")?.disable();
      if (!this.assetDTO?.id)
        this.ValidationService.showFailerToast(
          this.translationService.translate("AMCDetails.validationMsg")
        );
      return;
    }

    if (this.financialTransactionId) {
      this.updateAssetFinancialTransaction();
    } else {
      // Create new record
      this.createAssetFinancialTransaction();
    }
  }

  onBackClick() {
    this.router.navigate(["/asset/financial-transaction"]);
  }

  createAssetFinancialTransaction() {
    const formValue = this.assetFinancialTransactionForm.getRawValue();

    SwalLoaderUtility.showLoader('Saving...', 'Please wait');

    const payload = {
      ...formValue,
      financialTransactionDate: this.convertDate(
        formValue.financialTransactionDate
      ),
      referenceDocumentDate: this.convertDate(formValue.referenceDocumentDate),
      serviceAgentId:
        formValue?.serviceAgentId || "00000000-0000-0000-0000-000000000000",
      transactionCountryId:
        formValue?.transactionCountryId ||
        "00000000-0000-0000-0000-000000000000",
      transactionCurrencyId:
        formValue?.transactionCurrencyId ||
        "00000000-0000-0000-0000-000000000000",
      financialTransactionType:
        formValue?.financialTransactionType ||
        "00000000-0000-0000-0000-000000000000",
      code: this.code,
      authorityDetails: this.userId,
      status: formValue.status,
    };

    delete payload.Code;
    delete payload.tenantId;
    delete payload.id;

    this.assetFinancialTransactionService
      .createAssetFinancialTransaction(payload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/financial-transaction"]);
      })
      .catch((err) => {
        this.ValidationService.showFailerToast(
          this.translationService.translate(err?.message)
        );
        SwalLoaderUtility.hideLoader();
      });
  }

  updateAssetFinancialTransaction() {
    const formValue = this.assetFinancialTransactionForm.getRawValue();

    SwalLoaderUtility.showLoader('Saving...', 'Please wait');

    const payload = {
      ...formValue,
      financialTransactionDate: this.convertDate(
        formValue.financialTransactionDate
      ),
      referenceDocumentDate: this.convertDate(formValue.referenceDocumentDate),
      serviceAgentId:
        formValue?.serviceAgentId || "00000000-0000-0000-0000-000000000000",
      transactionCountryId:
        formValue?.transactionCountryId ||
        "00000000-0000-0000-0000-000000000000",
      transactionCurrencyId:
        formValue?.transactionCurrencyId ||
        "00000000-0000-0000-0000-000000000000",
      financialTransactionType:
        formValue?.financialTransactionType ||
        "00000000-0000-0000-0000-000000000000",
      code: this.code,
      authorityDetails: this.userId,
      status: formValue.status,
    };

    delete payload.Code;

    this.assetFinancialTransactionService
      .updateAssetFinancialTransaction(this.financialTransactionId, payload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/financial-transaction"]);
      })
      .catch((err) => {
        this.ValidationService.showFailerToast(
          this.translationService.translate(err?.message)
        );
        SwalLoaderUtility.hideLoader();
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

  ngOnDestroy(): void {
    this.routeSub.unsubscribe();
  }
}
