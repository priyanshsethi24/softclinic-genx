import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonDropdownModel, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'acc-bill-adjustment-package-reconciliation',
  templateUrl: './bill-adjustment-package-reconciliation.component.html',
  styleUrls: ['./bill-adjustment-package-reconciliation.component.css']
})
export class BillAdjustmentPackageReconciliationComponent implements OnInit {
  @ViewChild("serviceTable", { static: true }) public serviceTable: InlineEditableTableComponent;
  @Input() serviceDetail: any;
  @Input() admissionId: string;
  @Output() closeModal = new EventEmitter<{ serviceDetail?: any, isRefreshTable: boolean }>();
  packageDetails: CommonDropdownModel[] = [];
  filteredPackageDetails: CommonDropdownModel[] = [];
  selectedPackageId: string;
  selectedPackageDetail: any;
  admissionDetail: any;
  formGroup = new FormGroup({ Package: new FormControl("") });
  packagePrice: number = 0;
  amountUtilized: number = 0;
  profitLoss: number = 0;
  packageServiceIds: string[] = [];

  constructor(public translationService: ResourceTranslationService,
    public sharedService: SharedService) { }

  ngOnInit(): void {
    if(this.serviceDetail) {
      this.serviceDetail.forEach((item: any) => { if (item.packageId) item.colorCode = null });
      this.serviceTable.dataSource.data = this.serviceDetail;
    }
    this.BindMasterData().then(() => {
      if(this.admissionId) {
        if(this.packageDetails.length > 0) {
          this.sharedService.getDirectAdmissionById(this.admissionId).then((response: any) => {
            this.admissionDetail = response;
            const packageIds = response.packageDetails.map((pkg: any) => pkg.packageId);
            this.filteredPackageDetails = this.packageDetails.filter((x) =>
              packageIds.includes(x.id)
            );
          });
        }
      }
      this.serviceDetail.forEach((item: any) => {
        if(item.packageId) {
          item.packageName = this.packageDetails.find((pkg: any) => pkg.id === item.packageId)?.displayName;
        }
      });
    });
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getPackageMasterOData("", "")
      ]).then(function (response: any) {
        current.packageDetails = response[0].value;
        resolve();
      });
    });
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.closeModal.emit({ serviceDetail: this.serviceDetail, isRefreshTable: true });
  }

  onPackageChange(event: any) {
    this.selectedPackageId = event;
    this.amountUtilized = 0;
    this.profitLoss = 0;
    this.packageServiceIds = [];
    this.serviceDetail.forEach((item: any) => {
      item.isChecked = false;
      item.isEnabled = false;
      item.colorCode = null;
    });

    if(this.selectedPackageId) {
      const packageStartDate = new Date(this.admissionDetail.packageDetails.find((pkg: any) => pkg.packageId === this.selectedPackageId).startDate);
      const packageEndDate = new Date(this.admissionDetail.packageDetails.find((pkg: any) => pkg.packageId === this.selectedPackageId).endDate);

      this.sharedService.getPackageDetail(this.selectedPackageId).then((response: any) => {
        this.selectedPackageDetail = response;
        this.packagePrice = response.packagePrice;

        if(this.selectedPackageDetail.packageServices) {
          this.packageServiceIds = this.selectedPackageDetail.packageServices.map((service: any) => service.serviceId);
        }
        this.serviceDetail.forEach((item: any) => {
          if (this.packageServiceIds.includes(item.serviceId)) {
            if (new Date(item.serviceOrdDt) >= packageStartDate && new Date(item.serviceOrdDt) <= packageEndDate && (item.packageId === this.selectedPackageId || item.packageId === null)) {
              item.isEnabled = true;
              // if(item.packageId === this.selectedPackageId) {
              item.isChecked = true;
              item.colorCode = "#34ff103b";
              item.packageId = this.selectedPackageId;
              item.packageName = this.selectedPackageDetail.displayName;
              //}
            }
          }
          else {
            item.isEnabled = true;
          }
        });

        this.calculateAmountUtilized();
      });

      this.serviceTable.dataSource.data = [...this.serviceDetail];
    }
  }

  onPackageSelection(event: any, row: any) {
    row.isChecked = (event.target as HTMLInputElement).checked;
    if(!row.isChecked) {
      row.packageId = null;
      row.packageName = null;
      row.colorCode = null;
    }
    else {
      row.packageId = this.selectedPackageId;
      row.packageName = this.selectedPackageDetail.displayName;
      row.colorCode = "#34ff103b";
    }
    this.calculateAmountUtilized();
  }

  calculateAmountUtilized() {
    this.amountUtilized = 0;
    this.profitLoss = 0;
    this.serviceDetail.forEach((item: any) => {
      if(item.isChecked) {
        this.amountUtilized += item.netPrice;
      }
    });
    this.profitLoss = this.packagePrice - this.amountUtilized;
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.closeModal.emit({ isRefreshTable: false });
  }

}
