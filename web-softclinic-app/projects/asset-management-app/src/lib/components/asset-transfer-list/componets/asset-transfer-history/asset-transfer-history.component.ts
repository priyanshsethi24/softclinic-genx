import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { TableComponent, TableActionColumn } from "pck-general-components";
import { AssetTransferService } from "../../../../services/asset-transfer.service";
import { HttpResponse } from "@angular/common/http";
import Swal from "sweetalert2";
import { Router } from "@angular/router";

@Component({
  selector: "asset-transfer-history",
  // standalone: true,
  /*  imports: [
    CommonModule,
    TableComponent,
    TextColumnComponent,
  ], */
  templateUrl: "./asset-transfer-history.component.html",
  styleUrls: ["./asset-transfer-history.component.css"],
})
export class AssetTransferHistoryComponent implements OnInit, OnChanges {
  @ViewChild("TableListCard", { static: false })
  tableComponent!: TableComponent;
  @Input() tableListName: string = "Asset-Transfer-History-list";
  @Input() assetId: string = "";
  @Input() currentLocationList: any[] = [];
  @Input() newDepartmentList: any[] = [];

  constructor(
    private assetTransferService: AssetTransferService,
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
          this.assetTransferService
            .getAssetTransferList(filter, "", this.assetId)
            .then((response: HttpResponse<any>) => {
              const transformedData = response.body.map(
                (item: any, index: number) =>
                  this.transformVehicleData(item, index)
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

  transformVehicleData(asset: any, index: number) {
    return {
      ...asset,
      srNo: index + 1,
      transferDate: asset.transferDate
        ? new Date(asset.transferDate).toLocaleDateString()
        : "",
      newDepartmentName: this.getStaticMasterNameById(
        asset.newDepartmentId,
        "newDepartmentId"
      ),
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "newDepartmentId") {
      dataSource = this.newDepartmentList;
    }
    if (type === "location") {
      dataSource = this.currentLocationList;
    }
    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }

    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.name || found?.value : "";
  }

  redirectToEdit(row: any) {
    this.router.navigate([`asset/asset-transfer/edit/${row?.id}`]);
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
