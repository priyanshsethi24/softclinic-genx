import { CommonModule } from "@angular/common";
import { Component, HostListener, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup, ReactiveFormsModule } from "@angular/forms";
import {
  PckGeneralComponentsModule,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
  TextColumnComponent,
} from "pck-general-components";
import { AssetInfoSearchComponent } from "../commonComponent/asset-info-search/asset-info-search.component";
import { AssetDTO } from "../../models/assetList.model";
import { Router } from "@angular/router";
import { DeviceService } from "../../services/device.service";
import Swal from "sweetalert2";
import { AssetFinancialTransactionService } from "../../services/asset-financial-transaction.service";
import { HttpResponse } from "@angular/common/http";

@Component({
  selector: "asset-asset-financial-transaction-list",
  templateUrl: "./asset-financial-transaction-list.component.html",
  //styleUrls: ["./asset-financial-transaction-list.component.css"],
  /* imports: [
    CommonModule,
    ReactiveFormsModule,
    PckGeneralComponentsModule,
    TableComponent,
    TextColumnComponent,
    AssetInfoSearchComponent,
  ], */
})
export class AssetFinancialTransactionListComponent implements OnInit {
  @ViewChild("listTable", { static: false }) tableComponent!: TableComponent;
  formGroup: FormGroup;
  financialTransactionTypeList: any = [];
  tableListName: string = "Asset-Financial-Transaction-list";

  assetDTO: AssetDTO = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };
  isMobile: boolean = false;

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

  constructor(
    private router: Router,
    private deviceService: DeviceService,
    private translationService: ResourceTranslationService,
    private assetFinancialTransactionService: AssetFinancialTransactionService,
    private fb: FormBuilder
  ) {
    this.isMobile = this.deviceService.isMobile();
  }

  ngOnInit() {
    this.formGroup = this.fb.group({});
  }

  ngAfterViewInit(): void {
    if (!this.isMobile) {
      setTimeout(() => {
        this.prepareDataSource();
      }, 0);
    }
  }

  prepareDataSource() {
    if (this.tableComponent) {
      this.bindTable();
      this.tableComponent.refresh();
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.altKey && event.shiftKey) {
      switch (event.code) {
        case 'KeyA': event.preventDefault(); this.AddGroup(); break;
        case 'KeyX': event.preventDefault(); this.clearForm(); break;
        case 'KeyF': event.preventDefault();
          const searchInput = document.querySelector<HTMLInputElement>('asset-info-search input[type="search"]');
          if (searchInput) { searchInput.focus(); searchInput.select(); }
          break;
      }
    }
  }

  AddGroup() {
    this.router.navigate(["/asset/financial-transaction/create"]);
  }

  clearForm(): void {
    this.assetDTO = {
      name: "",
      id: "",
      displayName: "",
      code: "",
    };
    this.bindTable();
    this.tableComponent.refresh();
    if (this.formGroup) {
      this.formGroup.reset();
    }
  }

  onFilterSelect(event: any) {
    this.tableComponent.refresh();
    this.bindTable();
  }

  redirectToEdit(row) {
    this.router.navigate([`/asset/financial-transaction/edit/${row?.id}`]);
  }

  bindTable() {
    if (!this.tableComponent) {
      return;
    }

    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          Swal.fire({
            title: "Loading...",
            allowOutsideClick: false,
            showCancelButton: false,
            showConfirmButton: false,
            willOpen: () => {
              Swal.showLoading();
            },
          });
          this.assetFinancialTransactionService
            .getAssetFinancialTransactionList(filter, "", this.assetDTO.id)
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(
                (item: any, index: number) => this.transformAMCData(item, index)
              );
              const updatedResponse = {
                ...response,
                body: transformedData,
              };
              resolve(updatedResponse);
              Swal.close();
            })
            .catch((error) => {
              reject(error);
              Swal.close();
            });
        })
    );
  }

  transformAMCData(asset: any, index: number) {
    return {
      ...asset,
      srNo: index + 1,
      financialTransactionDate: asset.financialTransactionDate
        ? new Date(asset.financialTransactionDate).toLocaleDateString()
        : "",
      financialTransactionType: this.getStaticMasterNameById(
        asset.financialTransactionType,
        "financialTransactionType"
      ),
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "financialTransactionType") {
      dataSource = this.financialTransactionTypeList;
    }
    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }

    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.value : "";
  }

  CallBackVehicleInfo(event) {
    this.assetDTO = event;

    if (this.isMobile) {
      // this.router.navigate([`asset/asset-registration/view/true/${event.id}`]);
    } else {
      if (!this.assetDTO?.id) return;
      this.tableComponent.refresh();
    }
  }

  getTranslation(key: string): string {
    return this.translationService.translate(key);
  }
}
