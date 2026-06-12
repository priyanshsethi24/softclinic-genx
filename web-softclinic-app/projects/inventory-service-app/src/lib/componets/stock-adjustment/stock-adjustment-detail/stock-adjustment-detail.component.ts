import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { StockAdjustmentModel } from '../../../models/stock-adjustment-model';
import { StockAjustmentService } from '../../../services/stockadjustment-service';
import { StockAdjustmentItemListComponent } from '../stock-adjustment-item-list/stock-adjustment-item-list.component';

@Component({
  selector: 'invt-stock-adjustment-detail',
  templateUrl: './stock-adjustment-detail.component.html',
  styleUrls: ['./stock-adjustment-detail.component.css']
})
export class StockAdjustmentDetailComponent implements OnInit {

  private itemListComponent: StockAdjustmentItemListComponent;
  @ViewChild('itemDetail') set objectiveSearchcontent(content: StockAdjustmentItemListComponent) {
    if (content && !this.itemListComponent) {
      this.itemListComponent = content;
    }
  }
  stockAdjustmentTab: string;
  itemTab: string;
  submitted: boolean = false;

  formGroup: FormGroup;
  item: StockAdjustmentModel = new StockAdjustmentModel();
  getStockAdjustItem: StockAdjustmentModel = new StockAdjustmentModel();
  showSubmitButton: boolean = true;

  constructor(public translationService: ResourceTranslationService,
    private router: Router,
    private route: ActivatedRoute,
    public stockAjustmentService: StockAjustmentService,
    private formValidationService: FormValidationService) { }

  ngOnInit(): void {
    this.stockAdjustmentTab = this.translationService.translate("StockAdjustment.stockAdjustmentTab");
    this.itemTab = this.translationService.translate("GoodsReceipt.ItemDetails");
    this.BindFormgroup();

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.showSubmitButton = false;
        this.stockAjustmentService.getStockData(id).then((response) => {
          this.item = response;
          this.itemListComponent.setItem(response.stockAdjustmentDetail);
        });
      }
    });
  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      storeId: new FormControl("", Validators.required),
      facilityId: new FormControl("", Validators.required),
      documentDate: new FormControl(null),
      documentStatus: new FormControl('', Validators.required),
      adjustmentType: new FormControl('', Validators.required),
      stockadjustedBy: new FormControl(''),
      expenseAccount: new FormControl(null),
      remarks: new FormControl(null)
    });
  }

  save(event) {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.item.stockAdjustmentDetail.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("GoodsReceipt.ItemRequired"));
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.item.id) {
      this.stockAjustmentService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.stockAjustmentService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (buttonElement as HTMLElement).removeAttribute('disabled');
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }


  onBackClick() {
    this.router.navigate(["inventory/stockadjustment"]);
  }

  onTabClick(event) {
    return false;
  }
}
