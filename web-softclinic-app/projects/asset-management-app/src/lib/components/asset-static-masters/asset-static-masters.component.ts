import { id } from "@swimlane/ngx-charts";
import {
  Component,
  HostListener,
  OnInit,
  ViewChild,
  AfterViewInit,
  ChangeDetectorRef,
  Input,
} from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { CommonModule } from "@angular/common";
import {
  CommonMethod,
  Filter,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { HttpResponse } from "@angular/common/http";
import { StaticGeneralMasterService } from "../../services/static-general-master.service";
import { Subscription } from "rxjs";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { AssetStaticMaster } from "../../models/asset-static-master.model";

@Component({
  selector: "asset-static-masters",
  templateUrl: "./asset-static-masters.component.html",
  styleUrls: ["./asset-static-masters.component.css"],
})
export class AssetStaticMastersComponent implements OnInit, AfterViewInit {
  @ViewChild("listTable", { static: false }) tableComponent!: TableComponent;
  @Input() tableListName: string = "Asset-Static-Masters-list";
  assetStaticMasterForm: FormGroup;
  module: string = "asset";
  url = "";
  isShowaddValue2 = false;
  formLabels: any = {
    value: "Name",
    code: "Code",
    addvalue2: "Value",
  };
  masterGroupId: string = "";
  code = "Auto Generated";
  id: string | null = null;
  private routeSub: Subscription;
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];
  FormAdd = false;
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private staticGeneralMasterService: StaticGeneralMasterService,
    private ValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private cdr: ChangeDetectorRef,
    public common: CommonMethod
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.AddGroup();
    } else if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save();
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.onBackPage();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackPage();
    }
  }

  ngOnInit() {
    const segments = this.router.url.split("/");
    this.url = segments[2];
    this.initForm();
    this.getLabels();

    this.routeSub = this.route.paramMap.subscribe((params) => {
      this.id = params.get("id");
    });
  }

  ngAfterViewInit() {
    this.prepareDataSource();
  }

  initForm() {
    this.assetStaticMasterForm = this.fb.group({
      Code: [{ value: "Auto Generated", disabled: true }],
      value: ["", Validators.required],
      addvalue2: [""],
      Status: ["ACTIVE"],
      id: [null],
    });
  }

  getLabels() {
    console.log("URL=================>", this.url);
    const showAddValue2 = ["assetType", "depreciationType"];
    this.isShowaddValue2 = showAddValue2.includes(this.url);

    switch (this.url) {
      case "assetType":
        this.masterGroupId = "686ea617-8931-4bfd-be73-cf5f14b23740";
        this.formLabels = {
          code: "Asset Type Code",
          value: "Asset Type Name",
          addvalue2: "Asset Type Prefix",
          tableCode: "Common.AssetCode",
          tableValue: "Common.AssetName",
          tableAddvalue2: "Common.AssetPrefix",
        };
        break;
      case "depreciationType":
        this.masterGroupId = "dd0b46ef-098d-462d-8eb4-198d0b57decf";
        this.formLabels = {
          code: "Depreciation Type Code",
          value: "Depreciation Type Name",
          addvalue2: "Depreciation Type Percentage",
          tableCode: "Common.DepreciationCode",
          tableValue: "Common.DepreciationName",
          tableAddvalue2: "Common.DepreciationPrefix",
        };
        break;
      case "AMCType":
        this.masterGroupId = "c9a63959-02e5-48b3-b3f7-c991d5bd24aa";
        this.formLabels = {
          code: "AMC Type Code",
          value: "AMC Type Name",
          tableCode: "Common.AMCCode",
          tableValue: "Common.AMCName",
        };
        break;
      case "warrantyType":
        this.masterGroupId = "f0c9b6fe-087a-4808-a5cb-a65505ea2524";
        this.formLabels = {
          code: "Warranty Type Code",
          value: "Warranty Type Name",
          tableCode: "Common.WarrantyCode",
          tableValue: "Common.WarrantyName",
        };
        break;
      case "assetClass":
        this.masterGroupId = "a4a03ade-0e92-4910-a852-6f9dcf81959f";
        this.formLabels = {
          code: "Code",
          value: "Class",
          tableCode: "Common.code",
          tableValue: "Common.class",
        };
        break;
      case "costType":
        this.masterGroupId = "d4139bb4-b459-4a04-a0cf-9c8dcf3988b7";
        this.formLabels = {
          code: "Code",
          value: "Cost Type",
          tableCode: "Common.code",
          tableValue: "Common.costType",
        };
        break;
    }
  }

  prepareDataSource() {
    const filter: any = new Filter();
    filter.Page = 1;
    filter.PerPage = 10000;
    if (this.masterGroupId) {
      this.staticGeneralMasterService
        .getstaticgeneralmasterlistbyids([this.masterGroupId])
        .then((res: HttpResponse<any>) => {
          const staticGeneralMaster = res[0]?.staticGeneralMaster?.map(
            (element) => {
              return {
                ...element,
                activestatus: element?.activestatus ? "Active" : "Inactive",
                Status: element?.activestatus ? "ACTIVE" : "INACTIVE",
              };
            }
          );
          if (this.id) {
            this.patchFormData(staticGeneralMaster);
            this.FormAdd = true;
          }
          this.tableComponent.bind(() => Promise.resolve(staticGeneralMaster));
          this.tableComponent.refresh();
        })
        .catch((error) => {
          this.ValidationService.showFailerToast(
            this.translationService.translate(error?.message)
          );
        });
    }
  }

  patchFormData(staticGeneralMaster: AssetStaticMaster[]) {
    const element = staticGeneralMaster.find((el) => el.id === this.id);
    if (element) {
      this.code = element.code.toString();
      this.assetStaticMasterForm.patchValue(
        {
          Code: element.code,
          value: element.value,
          addvalue2: element.addvalue2,
          Status: (element as any).Status,
          id: element.id,
        },
        { emitEvent: false }
      );
    }
  }

  AddGroup() {
    this.clearForm();
    this.assetStaticMasterForm.patchValue(
      { Status: "ACTIVE" },
      { emitEvent: false }
    );
    this.FormAdd = true;
  }

  redirectToEdit(row: AssetStaticMaster) {
    this.router.navigate([`asset/${this.url}/edit/${row.id}`]);
  }

  onStatusChange(status: string) {
    this.assetStaticMasterForm.patchValue(
      { Status: status },
      { emitEvent: false }
    );
  }

  setStatus(newStatus: string) {
    if (this.assetStaticMasterForm.get("Status")?.value !== newStatus) {
      setTimeout(() => {
        this.assetStaticMasterForm.patchValue(
          { Status: newStatus },
          { emitEvent: false }
        );
      });
    }
  }

  save() {
    if (this.assetStaticMasterForm.invalid) {
      this.assetStaticMasterForm.markAllAsTouched();
      return;
    }

    if (this.id) {
      this.updateAssetStaticMaster();
    } else {
      this.saveAssetStaticMaster();
    }
  }

  saveAssetStaticMaster() {
    const { Code, id, Status, ...rest } = this.assetStaticMasterForm.value;
    const payload: Partial<AssetStaticMaster> = {
      ...rest,
      masterGroupId: this.masterGroupId,
      activestatus: Status === "ACTIVE" || Status === true,
    };
    this.staticGeneralMasterService
      .staticgeneralmastercreate(payload)
      .then((res: HttpResponse<any>) => {
        this.clearForm();
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.prepareDataSource();
        this.FormAdd = false;
      })
      .catch((error) => {
        this.ValidationService.showFailerToast(
          this.translationService.translate(error?.message)
        );
      });
  }

  updateAssetStaticMaster() {
    const { Status, ...rest } = this.assetStaticMasterForm.value;
    const payload: Partial<AssetStaticMaster> = {
      ...rest,
      code: this.code,
      masterGroupId: this.masterGroupId,
      activestatus: Status === "ACTIVE" || Status === true,
    };
    //  SwalLoaderUtility.showLoader("Updating...", "Please wait");
    this.staticGeneralMasterService
      .updateStaticgeneralmaster(this.id, payload)
      .then((res: HttpResponse<any>) => {
        this.clearForm();
        this.ValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.router.navigate([`asset/${this.url}`]);
        //  SwalLoaderUtility.hideLoader();
        this.FormAdd = false;
      })
      .catch((error) => {
        //  SwalLoaderUtility.hideLoader();
        this.ValidationService.showFailerToast(
          this.translationService.translate(error?.message)
        );
      });
  }

  clearForm() {
    this.code = "Auto Generated";
    this.assetStaticMasterForm.reset();
  }

  onBackClick() {
    this.router.navigate(["/"]);
  }

  onBackPage() {
    this.FormAdd = false;
    this.id = null;
    this.clearForm();
    if (this.route.snapshot.paramMap.has("id")) {
      this.router.navigate([`asset/${this.url}`]);
    } else {
      setTimeout(() => this.prepareDataSource(), 0);
    }
  }

  ngOnDestroy(): void {
    this.routeSub.unsubscribe();
  }
}
