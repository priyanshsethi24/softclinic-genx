import {
  Component,
  Input,
  OnChanges,
  OnInit,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import {
  TableActionColumn,
  TableComponent,
  TextColumnComponent,
} from "pck-general-components";
import { AMCDetailService } from "../../../../services/amcdetail.service";
import { VehicleService } from "../../../../services/vehicle.service";
import Swal from "sweetalert2";
import { HttpResponse } from "@angular/common/http";
import { CommonModule } from "@angular/common";
import { AssetFinancialTransactionService } from "../../../../services/asset-financial-transaction.service";

@Component({
  selector: "asset-financial-transaction-history",
  /*   standalone: true, */
  templateUrl: "./financial-transaction-history.component.html",
  styleUrls: ["./financial-transaction-history.component.css"],
  // imports: [CommonModule, TableComponent, TextColumnComponent],
})
export class FinancialTransactionHistoryComponent implements OnInit, OnChanges {
  @ViewChild("TableListCard", { static: false })
  tableComponent!: TableComponent;
  @Input() assetId: string = "";
  @Input() financialTransactionTypeList: any[] = [];
  @Input() serviceAgentList: any[] = [];
  @Input() transactionCountrList: any[] = [];
  @Input() transactionCurrencyList: any[] = [];
  @Input() tableListName: string = "Financial-Transaction-History-list";
  constructor(
    private assetFinancialTransactionService: AssetFinancialTransactionService,
    private router: Router
  ) {}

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

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    if (this.assetId) {
      this.prepareDataSource();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes["assetId"]) {
      if (this.assetId) {
        this.prepareDataSource();
      } else {
        this.resetTable();
      }
    }
  }

  prepareDataSource() {
    if (this.tableComponent) {
      this.bindTable();
      this.tableComponent.refresh();
    }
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
            .getAssetFinancialTransactionList(filter, "", this.assetId)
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

  redirectToEdit(row) {
    this.router.navigate([`/asset/financial-transaction/edit/${row?.id}`]);
  }

  onItemSelect(event: any) {
    // Handle item selection if needed
  }

  refreshTable() {
    if (this.tableComponent) {
      this.prepareDataSource();
    }
  }

  resetTable() {
    if (this.tableComponent) {
      this.tableComponent.bind(() => Promise.resolve([]));
      this.tableComponent.refresh();
    }
  }
}
