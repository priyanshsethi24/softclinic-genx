import {
  Component,
  Input,
  OnInit,
  OnChanges,
  SimpleChanges,
  ViewChild,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  TableComponent,
  TextColumnComponent,
  TableActionColumn,
} from "pck-general-components";
import { AMCDetailService } from "../../../../services/amcdetail.service";
import { VehicleService } from "../../../../services/vehicle.service";
import { HttpResponse } from "@angular/common/http";
import Swal from "sweetalert2";
import { Router } from "@angular/router";

@Component({
  selector: "amc-details-history",
  // imports: [CommonModule, TableComponent, TextColumnComponent],
  templateUrl: "./amc-details-history.component.html",
  styleUrls: ["./amc-details-history.component.css"],
})
export class AMCDetailsHistoryComponent implements OnInit, OnChanges {
  @ViewChild("TableListCard", { static: false })
  tableComponent!: TableComponent;

  @Input() assetId: string = "";
  @Input() amcTypeList: any[] = [];

  constructor(
    private amcDetailService: AMCDetailService,
    private vehicleservice: VehicleService,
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
          this.amcDetailService
            .getAMCDetailsList(filter, "", this.assetId)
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
      amcStartDate: asset.amcStartDate
        ? new Date(asset.amcStartDate).toLocaleDateString()
        : "",
      amcEndDate: asset.amcEndDate
        ? new Date(asset.amcEndDate).toLocaleDateString()
        : "",
      amcTypeId: this.getStaticMasterNameById(asset.amcTypeId, "amcTypeId"),
    };
  }

  getStaticMasterNameById(id: string, type?: string): string {
    let dataSource = [];
    if (type === "amcTypeId") {
      dataSource = this.amcTypeList;
    }
    if (!dataSource || !Array.isArray(dataSource)) {
      return "";
    }

    const found = dataSource.find((item) => item.id === id);
    return found ? found?.displayName || found?.value : "";
  }

  redirectToEdit(row: any) {
    this.router.navigate([`asset/AMC-details/edit/${row?.id}`]);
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
