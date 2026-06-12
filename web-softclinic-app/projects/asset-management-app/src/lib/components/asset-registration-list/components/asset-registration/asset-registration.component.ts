import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, FormArray, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import {
  Filter,
  ResourceTranslationService,
  FormValidationService,
  CommonMethod,
  MatSelectComponent,
} from "pck-general-components";
import { SharedService } from "../../../../services/shared.service";
import { InventoryService } from "../../../../services/inventory.service";
import { AssetRegistrationService } from "../../../../services/asset-registration.service";
import moment from "moment";
import { SwalLoaderUtility } from "../../../../utilities/swal-loader-utility";
import { FileItem } from '../../../../models/file-manager-model'
import { ConfirmationDialogComponent } from '../../../shared/confirmation-dialog/confirmation-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { UserPreferenceValidationService } from "common-service-app";

@Component({
  selector: "asset-registration",
  templateUrl: "./asset-registration.component.html",
  styleUrls: ["./asset-registration.component.scss"],
})
export class AssetRegistrationComponent implements OnInit {
  assetRegistrationForm: FormGroup;
  submitted = false;
  code = "Auto Generated";
  assetTypeList: any = []; //686ea617-8931-4bfd-be73-cf5f14b23740
  physicalStatusList: any = []; // f7ca7d6a-58c0-4c68-bf23-3f7bae7cd778
  calibrationTypeList: any = []; // f1e363db-54c9-438b-928b-80502f04d7aa
  condemnationTypeList: any = []; // cb9ef855-ba93-455f-8226-2ffcfae3c1fd
  groupList: any = [];
  departmentList = [];
  locationList: any = [];
  classList = [];
  manufactureList = [];
  vendorList = [];
  warrantyTypelist = [];
  amcTypeList = [];
  salesAgentList = [];
  poList = [];
  purchaseCountryList = [];
  currencyList = [];
  depreciationTypeList = [];
  costTypeList = [];
  editingIndex: number = -1;
  additionalCostsData: any[] = [];
  item: any = {};
  tenantId = "";
  updatePayload: any = {};
  facilityData: any = [];
  assetSearchData: any = { id: "", name: "", code: "", displayName: "" };
  @ViewChild("departmentlist")
  public departmentlistComponent: MatSelectComponent;
  assetId: string = "";
  panels = [
    { title: "Asset Master", expanded: true },
    { title: "Warranty Details", expanded: true },
    { title: "Technical Specifications", expanded: true },
    { title: "AMC Projection", expanded: true },
    { title: "Financial Details", expanded: true },
    { title: "Depreciation Details", expanded: true },
    { title: "Additional Cost", expanded: true },
    { title: "Asset Operational Status", expanded: true },
  ];

  files: File[] = [];
  fileItem: FileItem = new FileItem();
  uploadedFiles: any[] = [];
  oldFileSize: any = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private sharedService: SharedService,
    private inventoryService: InventoryService,
    private assetRegistrationService: AssetRegistrationService,
    private route: ActivatedRoute,
    private ValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public commonmethod: CommonMethod,
    private formValidationService: FormValidationService,
    private dialog: MatDialog,
    private sanitizer: DomSanitizer,
    private userPrefValidation: UserPreferenceValidationService
  ) { }

  ngOnInit() {
    this.route.paramMap.subscribe(() => {
      this.assetId = this.route.snapshot.paramMap.get("id") || "";
      this.item.userId = this.commonmethod.getTokenValue("UserId");
      this.initForm();
      this.getDropdownData();
      this.getFacility();
    });
  }

  getFacility() {
    if (this.item.userId) {
      this.commonmethod
        .getFacilityUserRole(this.item.userId)
        .then(async (response) => {
          if (response) {
            this.facilityData = response;
            this.setUserPreferences();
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
              this.assetRegistrationForm.patchValue({
                facilityId: userPrefs.facilityId,
              });
              this.item.facilityId = userPrefs.facilityId;
              this.getDepartment(userPrefs.facilityId).then((response) => {
                if (this.userPrefValidation.isValid("department", userPrefs.departmentId, this.departmentList)) {
                  setTimeout(() => {
                    this.item.departmentId = userPrefs.departmentId;
                    this.assetRegistrationForm.patchValue({
                      departmentId: userPrefs.departmentId,
                    });
                    this.getLocationList(userPrefs?.departmentId);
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

  initForm() {
    this.assetRegistrationForm = this.fb.group({
      Code: ["Auto Generated"],
      Status: ["ACTIVE"],
      assetName: ["", Validators.required],
      assetTypeId: ["", Validators.required],
      facilityId: ["", Validators.required],
      departmentId: ["", Validators.required],
      locationId: ["", Validators.required],
      // classId: ["", Validators.required],
      manufactureId: ["", Validators.required],
      /*  make: ["", Validators.required], */
      modelName: ["", Validators.required],
      serialNumber: ["", Validators.required],
      accountCode: [""],
      deliveryDate: ["", Validators.required],
      commissionDate: ["", Validators.required],
      applicableOnlyForVehicle: [false],
      physicalStatus: ['7ff9dda2-7004-4fd7-92e4-e3c7bf826aa6', Validators.required],
      calibrationType: ['2c00ffed-e581-48ea-9491-b4640c2ca6ae', Validators.required],
      condemnationType: ['b31e81f3-5718-4ba1-b2de-73c8d8a554ba'],

      assetWarrantyDetails: this.fb.group({
        id: [""],
        assetId: [""],
        vendorId: [""],
        warrantyStartDate: [""],
        warrantyEndDate: [""],
        warrantyTypeId: [""],
        extendedWarrantyApplicable: [false],
        extendedWarrantyStartDate: [""],
        extendedWarrantyEndDate: [""],
      }),
      technicalSpecifications: [""],
      assetAmcProjection: this.fb.group({
        id: [""],
        assetId: [""],
        amcStartDate: ["",],
        amcEndDate: ["",],
        amcAmount: [0,],
        amcTypeId: ["",],
        remarks: [""],
      }),
      assetFinancialDetails: this.fb.group({
        id: [""],
        assetId: [""],
        salesAgentId: ["",],
        poId: ["",],
        poNo: ["",],
        purchaseCountryId: ["",],
        orderDate: ["",],
        currencyId: ["",],
        conversionRate: ["",],
        purchaseAmountInInr: ["",],
        vendorId: [],
        poDocumentId: [],
        amountInPurchasedCurrency: ["",],
      }),
      assetDepreciationDetails: this.fb.group({
        id: [""],
        assetId: [""],
        depreciationStartDate: ["",],
        depreciationEndDate: ["",],
        depreciationTypeId: ["",],
        depreciationPercentage: ["",],
      }),
      assetAdditionalCostsForm: this.fb.group({
        costTypeId: [""],
        currencyId: [],
        amountInPurchasedCurrency: [""],
        conversionRate: [""],
        purchaseAmountInInr: [""],
      }),
      assetAdditionalCosts: this.fb.array([]),
    });
  }

  async getDepartment(facilityId: string) {
    try {
      const response: any = await this.commonmethod.getDepartment(facilityId);
      if (response?.value && response.value.length > 0) {
        this.departmentList = response.value;
        if (this.departmentlistComponent) {
          this.departmentlistComponent.setDataSource(this.departmentList);
        }
      } else {
        this.departmentList = [];
      }
      return response;
    } catch (error) {
      console.error("Error fetching departments:", error);
      this.departmentList = [];
      return null;
    }
  }

  getDropdownData() {
    const filter: any = new Filter();
    filter.Page = 1;
    filter.PerPage = 10000;
    SwalLoaderUtility.showLoader(
      "Loading data...",
      "Please wait while we fetch the records"
    );
    const getAssetStaticgeneralmaster =
      this.sharedService.getStaticgeneralmaster(filter);
    const getInventoryStaticgeneralmaster =
      this.inventoryService.getManufacturervendors(
        "vendorType eq 'MANUFACTURER'",
        "id,name,displayName,code"
      );
    const getCostType = this.sharedService.getstaticgeneralmasterlistbyids([
      "d4139bb4-b459-4a04-a0cf-9c8dcf3988b7",

    ]);
    const getSalesAgent = this.inventoryService.getManufacturervendors(
      "vendorType eq 'SUPPLIER'",
      "id,name,displayName,code"
    );

    const getCurrency = this.inventoryService.getcurrencylist(
      "",
      "id,name,displayName,code"
    );
    const getCountry = this.inventoryService.getCountryList("", "");
    const getVendors = this.inventoryService.getManufacturervendors(
      "vendorType eq 'VENDOR'",
      "id,name,displayName,code"
    );
    const getLocationList = this.sharedService.getLocationLists("locationTypeId eq 'SPECIFICAREA'", "id,name,displayName,code")

    Promise.all([
      getAssetStaticgeneralmaster,
      getInventoryStaticgeneralmaster,
      getCostType,
      getSalesAgent,
      getCurrency,
      getCountry,
      getVendors,
      getLocationList
    ])
      .then(
        ([
          assetStaticgeneralmaster,
          inventoryStaticgeneralmaster,
          costType,
          salesAgent,
          currency,
          country,
          vendors,
          locationList
        ]: any) => {
          assetStaticgeneralmaster?.body?.forEach((element) => {
            switch (element?.id) {
              case "686ea617-8931-4bfd-be73-cf5f14b23740":
                this.assetTypeList = element?.staticGeneralMaster.map(
                  (item) => ({
                    id: item.id,
                    name: item.value,
                    displayName: item.value,
                  })
                );
                break;
              case "a4a03ade-0e92-4910-a852-6f9dcf81959f":
                this.classList = element?.staticGeneralMaster.map((item) => ({
                  id: item.id,
                  name: item.value,
                  displayName: item.value,
                }));
                break;
              case "f0c9b6fe-087a-4808-a5cb-a65505ea2524":
                this.warrantyTypelist = element?.staticGeneralMaster.map(
                  (item) => ({
                    id: item.id,
                    name: item.value,
                    displayName: item.value,
                  })
                );
                break;
              case "c9a63959-02e5-48b3-b3f7-c991d5bd24aa":
                this.amcTypeList = element?.staticGeneralMaster.map((item) => ({
                  id: item.id,
                  name: item.value,
                  displayName: item.value,
                }));
                break;
              case "dd0b46ef-098d-462d-8eb4-198d0b57decf":
                this.depreciationTypeList = element?.staticGeneralMaster.map(
                  (item) => ({
                    id: item.id,
                    name: item.value,
                    displayName: item.value,
                  })
                );
                break;
              case "f7ca7d6a-58c0-4c68-bf23-3f7bae7cd778":
                this.physicalStatusList = element?.staticGeneralMaster.map(
                  (item) => ({
                    id: item.id,
                    name: item.value,
                    displayName: item.value,
                  })
                );
                break;
              case "f1e363db-54c9-438b-928b-80502f04d7aa":
                this.calibrationTypeList = element?.staticGeneralMaster.map(
                  (item) => ({
                    id: item.id,
                    name: item.value,
                    displayName: item.value,
                  })
                );
                break;
              case "cb9ef855-ba93-455f-8226-2ffcfae3c1fd":
                this.condemnationTypeList = element?.staticGeneralMaster.map(
                  (item) => ({
                    id: item.id,
                    name: item.value,
                    displayName: item.value,
                  })
                );
                break;
            }
          });
          this.salesAgentList =
            salesAgent?.value?.map((item) => ({
              id: item.id,
              name: item.name || item.displayName,
              displayName: item.displayName || item.name,
            })) || [];

          this.manufactureList =
            inventoryStaticgeneralmaster?.value?.map((item) => ({
              id: item.id,
              name: item.name || item.displayName,
              displayName: item.displayName || item.name,
            })) || [];

          this.vendorList =
            vendors?.value?.map((vendor) => ({
              id: vendor.id,
              name: vendor.name || vendor.displayName,
              displayName: vendor.displayName || vendor.name,
            })) || [];

          this.costTypeList =
            costType[0]?.staticGeneralMaster?.map((item) => ({
              id: item?.id,
              name: item?.value,
              displayName: item?.value,
            })) || [];

          this.currencyList = currency?.value || [];

          this.purchaseCountryList = country?.value || [];
          // this.locationList = locationList?.value || [];
          if (this.assetId) {
            this.getAssAssetRegistrationById();
          }
          SwalLoaderUtility.hideLoader();
        }
      )
      .catch((err) => {
        // console.error("Error exporting authorization records", );
        SwalLoaderUtility.hideLoader();
      });
  }

  getAssAssetRegistrationById() {
    SwalLoaderUtility.showLoader("Loading asset details...", "Please wait");

    this.assetRegistrationService
      .getAssetRegistrationById(this.assetId)
      .then(async (res) => {
        this.getLocationList(res.body?.departmentId);
        this.tenantId = res.body?.tenantId;
        this.code = res.body?.code;
        const updateFormData = res.body;

        // Convert date fields from ISO to display format
        this.convertDatesForDisplay(updateFormData);
        updateFormData.deliveryDate = this.converDateToISO(
          updateFormData.deliveryDate
        );
        updateFormData.commissionDate = this.converDateToISO(
          updateFormData.commissionDate
        );

        if (updateFormData.assetAdditionalCosts) {
          this.additionalCostsData = [...updateFormData.assetAdditionalCosts];
        }

        updateFormData.Status = updateFormData.status.toUpperCase() == "ACTIVE" ? "ACTIVE" : "INACTIVE";
        this.item.status = updateFormData.Status;
        this.updatePayload = updateFormData;
        if (updateFormData.facilityId) {
          await this.getDepartment(updateFormData.facilityId);
        }

        if (updateFormData?.assetFinancialDetails?.salesAgentId) {
          await this.getPOList(
            updateFormData.assetFinancialDetails.salesAgentId
          );
        }

        // if (updateFormData?.assetWarrantyDetails?.extendedWarrantyApplicable) {
        //   this.assetRegistrationForm
        //     .get("assetWarrantyDetails.extendedWarrantyStartDate")
        //     .setValidators(Validators.required);
        //   this.assetRegistrationForm
        //     .get("assetWarrantyDetails.extendedWarrantyEndDate")
        //     .setValidators(Validators.required);
        // }

        this.assetRegistrationForm.patchValue(updateFormData);
        if (res?.body?.uploadedFiles?.length > 0) {
          this.uploadedFiles = res?.body?.uploadedFiles[0]?.fileList || [];
          this.uploadedFiles = this.uploadedFiles.map(file => {
            return {
              ...file,
              filesize: Number(file.filesize)
            };
          });
        }
        this.assetRegistrationForm.updateValueAndValidity();
        setTimeout(() => {
          if (
            updateFormData?.assetWarrantyDetails?.extendedWarrantyApplicable
          ) {
            this.assetRegistrationForm.get("assetWarrantyDetails").patchValue({
              extendedWarrantyStartDate:
                updateFormData.assetWarrantyDetails.extendedWarrantyStartDate,
              extendedWarrantyEndDate:
                updateFormData.assetWarrantyDetails.extendedWarrantyEndDate,
            });
          }
        }, 100);
        SwalLoaderUtility.hideLoader();
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
      });
  }

  onCodeChange(event: any): void {
    // this.item.code = event;
  }

  setStatus(newStatus: string) {
    this.assetRegistrationForm.patchValue({ Status: newStatus });
  }

  onTextValueChange(field) {
    // if (field.text == "remark") {
    //   this.item[field.text] = field.value;
    // }
    // else {
    //   this.item[field.text] = field.value.toUpperCase();
    // }
  }

  onSelectionChange(event: any, fieldtext: string) {
    if (fieldtext === "facilityId") {
      this.assetRegistrationForm.patchValue({ departmentId: "" });
      this.departmentList = [];
      if (event && event.id) {
        this.getDepartment(event.id);
      }
    } else if (fieldtext === "salesAgentId") {
      this.assetRegistrationForm.get("assetFinancialDetails.poId").reset();
      this.poList = [];
      if (event && event.id) {
        this.getPOList(event?.id);
      }
    } else if (fieldtext === "department") {
      this.locationList = [];
      this.getLocationList(event);
    }
  }

  getLocationList(departmentId) {
    this.sharedService.getLocationByDepartmentAndType(departmentId, 'SPECIFICAREA').then((response: any) => {
      this.locationList = response || [];
    }).catch(err => {
      this.locationList = [];
    })
  }

  getPOList(salesAgentId: string) {
    this.inventoryService
      .getpobasedonvendor(salesAgentId)
      .then((res) => {
        if (res) {
          this.poList = res;
        }
      })
      .catch((err) => { });
  }

  onDateSelect(datevalue, field) { }

  radioChange(event, field) {
    if (field === "extendedWarrantyApplicable") {
      this.assetRegistrationForm
        .get("assetWarrantyDetails")
        ?.patchValue({ [field]: event.checked });

      if (event.checked) {
        // this.assetRegistrationForm
        //   .get("assetWarrantyDetails.extendedWarrantyStartDate")
        //   .setValidators(Validators.required);
        // this.assetRegistrationForm
        //   .get("assetWarrantyDetails.extendedWarrantyEndDate")
        //   .setValidators(Validators.required);
      } else {
        // this.assetRegistrationForm
        //   .get("assetWarrantyDetails.extendedWarrantyStartDate")
        //   .clearValidators();
        // this.assetRegistrationForm
        //   .get("assetWarrantyDetails.extendedWarrantyEndDate")
        //   .clearValidators();
        this.assetRegistrationForm
          .get("assetWarrantyDetails.extendedWarrantyStartDate")
          .setErrors(null);
        this.assetRegistrationForm
          .get("assetWarrantyDetails.extendedWarrantyEndDate")
          .setErrors(null);
      }
    } else {
      this.assetRegistrationForm.patchValue({ [field]: event.checked });
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (document.querySelector('.cdk-overlay-container .cdk-overlay-pane')) return;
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
    const invalidControls = [];
    Object.keys(this.assetRegistrationForm.controls).forEach((key) => {
      const control = this.assetRegistrationForm.get(key);
      if (control.invalid) {
        invalidControls.push({ field: key, errors: control.errors });
        if (control instanceof FormGroup) {
          Object.keys((control as FormGroup).controls).forEach((nestedKey) => {
            const nestedControl = control.get(nestedKey);
            if (nestedControl.invalid) {
              invalidControls.push({
                field: `${key}.${nestedKey}`,
                errors: nestedControl.errors,
              });
            }
          });
        }
      }
    });

    if (invalidControls.length > 0) {
      this.assetRegistrationForm.markAllAsTouched();
      return;
    }

    if (this.assetId) {
      this.assetRegistrationUpdate();
    } else {
      this.assetregistrationcreate();
    }
  }

  assetregistrationcreate() {
    SwalLoaderUtility.showLoader("Saving asset...", "Please wait");
    const rawFormValue = this.assetRegistrationForm.getRawValue();
    const statusValue =
      typeof rawFormValue.Status === "boolean"
        ? rawFormValue.Status
          ? "ACTIVE"
          : "INACTIVE"
        : rawFormValue.Status;
    const { Status, ...formValue } = rawFormValue;
    const payload = { ...formValue, name: formValue?.assetName };

    // Convert date fields using moment.js
    this.convertDateFields(payload);

    // Function to recursively remove null/empty fields and set GUID fields to default
    const removeNullFields = (obj: any): any => {
      if (Array.isArray(obj)) {
        return obj
          .map(removeNullFields)
          .filter((item) => item !== null && item !== undefined);
      } else if (obj !== null && typeof obj === "object") {
        const cleaned = {};
        const guidFields = [
          "assetTypeId",
          "groupId",
          "departmentId",
          "locationId",
          "classId",
          "manufactureId",
          "accountCode",
          "vendorId",
          "warrantyTypeId",
          "amcTypeId",
          "salesAgentId",
          "poId",
          "purchaseCountryId",
          "currencyId",
          "poDocumentId",
          "depreciationTypeId",
        ];

        Object.keys(obj).forEach((key) => {
          const value = obj[key];
          if (
            guidFields.includes(key) &&
            (value === null || value === undefined || value === "")
          ) {
            cleaned[key] = "00000000-0000-0000-0000-000000000000";
          } else if (value !== null && value !== undefined && value !== "") {
            if (typeof value === "object") {
              const cleanedValue = removeNullFields(value);
              if (
                Array.isArray(cleanedValue)
                  ? cleanedValue.length > 0
                  : Object.keys(cleanedValue).length > 0
              ) {
                cleaned[key] = cleanedValue;
              }
            } else {
              cleaned[key] = value;
            }
          }
        });
        return cleaned;
      }
      return obj;
    };

    const cleanedPayload = removeNullFields(payload);

    // Add empty objects if they don't exist
    if (!cleanedPayload.assetWarrantyDetails)
      cleanedPayload.assetWarrantyDetails = {};
    if (!cleanedPayload.assetAmcProjection)
      cleanedPayload.assetAmcProjection = {};
    if (!cleanedPayload.assetFinancialDetails)
      cleanedPayload.assetFinancialDetails = {};
    if (!cleanedPayload.assetDepreciationDetails)
      cleanedPayload.assetDepreciationDetails = {};
    cleanedPayload.assetAdditionalCosts = this.additionalCostsData;
    cleanedPayload.Status = statusValue;
    cleanedPayload.activestatus = statusValue === "ACTIVE";
    const { assetAdditionalCostsForm, ...finalPayload } = cleanedPayload;
    finalPayload.uploadedFiles = this.uploadedFiles;
    this.assetRegistrationService
      .assetregistrationcreate(finalPayload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/asset-registration"]);
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
        console.error("Error in Asset Registration:", err);
      });
  }

  assetRegistrationUpdate() {
    SwalLoaderUtility.showLoader("Updating asset...", "Please wait");
    const rawFormValue = this.assetRegistrationForm.getRawValue();
    const statusValue =
      typeof rawFormValue.Status === "boolean"
        ? rawFormValue.Status
          ? "ACTIVE"
          : "INACTIVE"
        : rawFormValue.Status;
    const { Status, ...formValue } = rawFormValue;
    const payload = { ...formValue, name: formValue?.assetName };

    // Convert date fields using moment.js
    this.convertDateFields(payload);

    // Function to recursively remove null/empty fields and set GUID fields to default
    const removeNullFields = (obj: any): any => {
      if (Array.isArray(obj)) {
        return obj
          .map(removeNullFields)
          .filter((item) => item !== null && item !== undefined);
      } else if (obj !== null && typeof obj === "object") {
        const cleaned = {};
        const guidFields = [
          "assetTypeId",
          "groupId",
          "departmentId",
          "locationId",
          "classId",
          "manufactureId",
          "accountCode",
          "vendorId",
          "warrantyTypeId",
          "amcTypeId",
          "salesAgentId",
          "poId",
          "purchaseCountryId",
          "currencyId",
          "poDocumentId",
          "depreciationTypeId",
        ];

        Object.keys(obj).forEach((key) => {
          const value = obj[key];
          if (
            guidFields.includes(key) &&
            (value === null || value === undefined || value === "")
          ) {
            cleaned[key] = "00000000-0000-0000-0000-000000000000";
          } else if (value !== null && value !== undefined && value !== "") {
            if (typeof value === "object") {
              const cleanedValue = removeNullFields(value);
              if (
                Array.isArray(cleanedValue)
                  ? cleanedValue.length > 0
                  : Object.keys(cleanedValue).length > 0
              ) {
                cleaned[key] = cleanedValue;
              }
            } else {
              cleaned[key] = value;
            }
          }
        });
        return cleaned;
      }
      return obj;
    };

    const cleanedPayload: any = removeNullFields(payload);

    // Add empty objects if they don't exist
    if (!cleanedPayload.assetWarrantyDetails)
      cleanedPayload.assetWarrantyDetails = {};
    if (!cleanedPayload.assetAmcProjection)
      cleanedPayload.assetAmcProjection = {};
    if (!cleanedPayload.assetFinancialDetails)
      cleanedPayload.assetFinancialDetails = {};
    if (!cleanedPayload.assetDepreciationDetails)
      cleanedPayload.assetDepreciationDetails = {};
    cleanedPayload.assetAdditionalCosts = this.additionalCostsData;

    cleanedPayload.id = this.assetId;
    cleanedPayload.code = this.code;
    cleanedPayload.tenantId = this.tenantId;
    cleanedPayload.Status = statusValue;
    cleanedPayload.activestatus = statusValue === "ACTIVE";
    const { assetAdditionalCostsForm, ...finalPayload } = cleanedPayload;
    delete finalPayload.Code;
    finalPayload.uploadedFiles = this.uploadedFiles;

    this.assetRegistrationService
      .assetRegistrationUpdate(this.assetId, finalPayload)
      .then((res) => {
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        SwalLoaderUtility.hideLoader();
        this.router.navigate(["/asset/asset-registration"]);
      })
      .catch((err) => {
        SwalLoaderUtility.hideLoader();
        console.error("Error in Asset Registration:", err);
      });
  }

  clearForm() {
    this.assetRegistrationForm.reset();
    this.assetRegistrationForm.patchValue({ Status: "ACTIVE" });
  }

  onBackClick() {
    this.router.navigate(["/asset/asset-registration"]);
  }

  onAssetSelected(asset: any) {
    if (asset && asset.id) {
      this.assetSearchData = asset;
      this.router.navigate(["/asset/asset-registration", asset.id]);
    }
  }

  clearAssetSelection() {
    this.assetSearchData = { id: "", name: "", code: "", displayName: "" };
  }

  createAdditionalCostGroup() {
    return this.fb.group({
      costTypeId: [""],
      currencyId: [""],
      amountInPurchasedCurrency: [0],
      conversionRate: [0],
      purchaseAmountInInr: [0],
    });
  }

  get assetAdditionalCosts() {
    return this.assetRegistrationForm.get("assetAdditionalCosts") as FormArray;
  }

  addAdditionalCost() {
    const formValue = this.assetRegistrationForm.get(
      "assetAdditionalCostsForm"
    )?.value;
    if (this.editingIndex >= 0) {
      this.additionalCostsData[this.editingIndex] = { ...formValue };
      this.editingIndex = -1;
    } else {
      this.additionalCostsData.push({ ...formValue });
    }
    this.resetAdditionalCostForm();
  }

  editAdditionalCost(index: number) {
    this.editingIndex = index;
    const cost = this.additionalCostsData[index];
    this.assetRegistrationForm
      .get("assetAdditionalCostsForm")
      ?.patchValue(cost);
  }

  removeAdditionalCost(index: number) {
    this.additionalCostsData.splice(index, 1);
    if (this.editingIndex === index) {
      this.editingIndex = -1;
      this.resetAdditionalCostForm();
    }
  }

  resetAdditionalCostForm() {
    this.assetRegistrationForm.get("assetAdditionalCostsForm")?.reset({
      costTypeId: "",
      currencyId: "",
      amountInPurchasedCurrency: 0,
      conversionRate: 0,
      purchaseAmountInInr: 0,
    });
  }

  getCostTypeName(id: string): string {
    const costType = this.costTypeList.find((item) => item.id === id);
    return costType ? costType.displayName : "";
  }

  getCurrencyName(id: string): string {
    const currency = this.currencyList.find((item) => item.id === id);
    return currency ? currency.displayName : "";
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

  private convertDatesForDisplay(data: any): void {
    // Convert nested object date fields
    if (data.assetWarrantyDetails) {
      [
        "warrantyStartDate",
        "warrantyEndDate",
        "extendedWarrantyStartDate",
        "extendedWarrantyEndDate",
      ].forEach((field) => {
        const value = data.assetWarrantyDetails[field];
        if (value && value !== "" && value !== null) {
          const momentDate = ((moment as any).default || moment)(value);
          if (momentDate.isValid()) {
            data.assetWarrantyDetails[field] = momentDate.format("DD/MM/YYYY");
          }
        }
      });
    }

    if (data.assetAmcProjection) {
      ["amcStartDate", "amcEndDate"].forEach((field) => {
        if (
          data.assetAmcProjection[field] &&
          data.assetAmcProjection[field] !== ""
        ) {
          const momentDate = ((moment as any).default || moment)(
            data.assetAmcProjection[field]
          );
          if (momentDate.isValid()) {
            data.assetAmcProjection[field] = momentDate.format("DD/MM/YYYY");
          }
        }
      });
    }

    if (data.assetFinancialDetails) {
      if (
        data.assetFinancialDetails.orderDate &&
        data.assetFinancialDetails.orderDate !== ""
      ) {
        const momentDate = ((moment as any).default || moment)(
          data.assetFinancialDetails.orderDate
        );
        if (momentDate.isValid()) {
          data.assetFinancialDetails.orderDate =
            momentDate.format("DD/MM/YYYY");
        }
      }
    }

    if (data.assetDepreciationDetails) {
      ["depreciationStartDate", "depreciationEndDate"].forEach((field) => {
        if (
          data.assetDepreciationDetails[field] &&
          data.assetDepreciationDetails[field] !== ""
        ) {
          const momentDate = ((moment as any).default || moment)(
            data.assetDepreciationDetails[field]
          );
          if (momentDate.isValid()) {
            data.assetDepreciationDetails[field] =
              momentDate.format("DD/MM/YYYY");
          }
        }
      });
    }
  }

  private convertDateFields(payload: any): void {
    const dateFields = [
      "deliveryDate",
      "commissionDate",
      "warrantyStartDate",
      "warrantyEndDate",
      "extendedWarrantyStartDate",
      "extendedWarrantyEndDate",
      "amcStartDate",
      "amcEndDate",
      "orderDate",
      "depreciationStartDate",
      "depreciationEndDate",
    ];

    // Convert main level date fields
    dateFields.forEach((field) => {
      if (payload[field] && payload[field] !== "") {
        const momentDate = ((moment as any).default || moment)(
          payload[field],
          ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", moment.ISO_8601],
          true
        );
        if (momentDate.isValid()) {
          payload[field] = momentDate.utc(true).toISOString();
        }
      }
    });

    // Convert nested object date fields
    if (payload.assetWarrantyDetails) {
      [
        "warrantyStartDate",
        "warrantyEndDate",
        "extendedWarrantyStartDate",
        "extendedWarrantyEndDate",
      ].forEach((field) => {
        if (
          payload.assetWarrantyDetails[field] &&
          payload.assetWarrantyDetails[field] !== ""
        ) {
          const momentDate = ((moment as any).default || moment)(
            payload.assetWarrantyDetails[field],
            ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", moment.ISO_8601],
            true
          );
          if (momentDate.isValid()) {
            payload.assetWarrantyDetails[field] = momentDate
              .utc(true)
              .toISOString();
          }
        }
      });
    }

    if (payload.assetAmcProjection) {
      ["amcStartDate", "amcEndDate"].forEach((field) => {
        if (
          payload.assetAmcProjection[field] &&
          payload.assetAmcProjection[field] !== ""
        ) {
          const momentDate = ((moment as any).default || moment)(
            payload.assetAmcProjection[field],
            ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", moment.ISO_8601],
            true
          );
          if (momentDate.isValid()) {
            payload.assetAmcProjection[field] = momentDate
              .utc(true)
              .toISOString();
          }
        }
      });
    }

    if (payload.assetFinancialDetails) {
      if (
        payload.assetFinancialDetails.orderDate &&
        payload.assetFinancialDetails.orderDate !== ""
      ) {
        const momentDate = ((moment as any).default || moment)(
          payload.assetFinancialDetails.orderDate,
          ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", moment.ISO_8601],
          true
        );
        if (momentDate.isValid()) {
          payload.assetFinancialDetails.orderDate = momentDate
            .utc(true)
            .toISOString();
        }
      }
    }

    if (payload.assetDepreciationDetails) {
      ["depreciationStartDate", "depreciationEndDate"].forEach((field) => {
        if (
          payload.assetDepreciationDetails[field] &&
          payload.assetDepreciationDetails[field] !== ""
        ) {
          const momentDate = ((moment as any).default || moment)(
            payload.assetDepreciationDetails[field],
            ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", moment.ISO_8601],
            true
          );
          if (momentDate.isValid()) {
            payload.assetDepreciationDetails[field] = momentDate
              .utc(true)
              .toISOString();
          }
        }
      });
    }
  }

  onFileUpload(event: any) {
    // const files = event.target.files;
    // if (files && files.length > 0) {
    //   for (let i = 0; i < files.length; i++) {
    //     const file = files[i];
    //     this.uploadedFiles.push({
    //       name: file.name,
    //       size: file.size,
    //       type: file.type,
    //       file: file,
    //     });
    //   }
    // }
    // event.target.value = "";

    let filesList: FileList = event.target.files;
    if (filesList.length > 0) {
      for (let index = 0; index < filesList.length; index++) {
        const file: File = filesList[index];
        const fsize = filesList[index].size;
        const files = Math.round(fsize / 1024);
        // this.oldFileSize.push(files);
        if (filesList[index].name.length >= 220) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.filenamelong")
          );
        } else if (files >= 50000) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.fileallowed")
          );
        } else {
          this.files.push(file);
          this.handleInputChange(file); //turn into base64
        }
      }
    }
  }

  handleInputChange(files: File) {
    var file = files;
    var reader = new FileReader();
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.fileItem.filePath = reader.result;
      this.fileItem.fileName = files.name;
      this.fileItem.fileSize = Math.round(files.size / 1024);
      this.fileItem.type = files.type
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    if (!this.uploadedFiles) this.uploadedFiles = [];

    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.fileItem.imgbase64 = base64result;
    let fileItem = new FileItem();
    fileItem.fileName = this.fileItem.fileName;
    fileItem.filePath = this.fileItem.filePath;
    fileItem.imgbase64 = base64result;
    fileItem.fileSize = this.fileItem.fileSize;
    fileItem.type = this.fileItem.type;
    this.uploadedFiles.push(fileItem);
    this.oldFileSize.push(fileItem);
  }

  viewFile(index: number) {
    const file = this.uploadedFiles[index];
    let filePath = file?.filePath;
    filePath = filePath.replace(/^.*base64,/, "");
    const base64Data = file?.imgbase64 || filePath;
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters?.length);
    for (let i = 0; i < byteCharacters?.length; i++) {
      byteNumbers[i] = byteCharacters?.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: file?.type });
    const url = URL.createObjectURL(blob);

    if (file?.type?.startsWith("image/")) {
      this.dialog.open(ConfirmationDialogComponent, {
        width: "80%",
        maxWidth: "800px",
        data: {
          title: file?.fileName,
          message: "",
          imageUrl: this.sanitizer?.bypassSecurityTrustUrl(url),
          confirmText: "Close",
          cancelText: "",
        },
      });
    } else if (file?.type === "application/pdf") {
      window.open(url, "_blank");
    } else {
      this.formValidationService.showFailerToast(
        "Preview not available for this file type",
      );
    }
  }

  downloadFile(index: number) {
    const file = this.uploadedFiles[index];
    let filePath = file?.filePath;
    filePath = filePath.replace(/^.*base64,/, "");
    const base64Data = file?.imgbase64 || filePath;
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: file.type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file?.fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  deleteFile(file: any, index: number) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: "400px",
      data: {
        title: "Delete File",
        message: `Are you sure you want to delete "${this.uploadedFiles[index]?.fileName}"?`,
        confirmText: "Delete",
        cancelText: "Cancel",
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.uploadedFiles.splice(index, 1);
        if (file?.id) {
          this.deleteFileById(file?.id)
        } else {
          this.formValidationService.showSuccessToast(
            "File deleted successfully",
          );
        }
      }
    });
  }

  deleteFileById(id) {
    this.assetRegistrationService.deleteFileById(id).then(res => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.DeleteFileMsgSuccess")
      );
    }).catch(err => {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.DeleteFileMsg")
      );
    })
  }
}
