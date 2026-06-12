import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { StockTransferRequestItemListComponent } from '../stock-transfer-request-item-list/stock-transfer-request-item-list.component';
import { StockTransferRequestModel } from '../../../models/stock-transfer-request-model';
import { StockTransferRequestService } from '../../../services/stocktransferrequest-service';

@Component({
  selector: 'invt-stock-transfer-request-detail',
  templateUrl: './stock-transfer-request-detail.component.html',
  styleUrls: ['./stock-transfer-request-detail.component.css']
})
export class StockTransferRequestDetailComponent implements OnInit {

  private itemListComponent: StockTransferRequestItemListComponent;

  @ViewChild('itemDetail') set objectiveSearchcontent(content: StockTransferRequestItemListComponent) {
    if(content && !this.itemListComponent) {
      this.itemListComponent = content;
    }
  }

  stockTransfer: string;
  itemTab: string;
  submitted: boolean = false;

  formGroup: FormGroup;
  item: StockTransferRequestModel = new StockTransferRequestModel();
  showSubmitButton: boolean = true;
  isEdit: any = false;
  selectedtabIndex: any = 0;

  constructor(public translationService: ResourceTranslationService,
    private router: Router,
    private route: ActivatedRoute,
    public stockTransferRequestService: StockTransferRequestService,
    private formValidationService: FormValidationService) { }

  ngOnInit(): void {
    this.stockTransfer = this.translationService.translate("StockTransfer.StockTransfer");
    this.itemTab = this.translationService.translate("StockTransfer.ItemDetails");
    this.BindFormgroup();

    this.route.params.subscribe((params) => {
      var id = params["id"];
      var edit = params["isEdit"];
      this.isEdit = edit == "true" ? true : false;
      if(id) {
        this.showSubmitButton = edit == "true" ? true : false;
        this.stockTransferRequestService.getStockData(id).then((response: any) => {
          this.item = response;
          if(this.isEdit && this.item.documentStatus == 'DOCUMENTSUBMITTED') {
            this.item.documentStatus = 'DOCUMENTAPPROVED';
          }
          this.item.stocktransferrequestitemdetail = response.stocktransferrequestitemdetail;
          this.itemListComponent?.setItem(response.stocktransferrequestitemdetail);
        });
      } else {
        this.item = new StockTransferRequestModel();
        this.item.documentStatus = 'DOCUMENTSUBMITTED';
        this.formGroup.patchValue({ documentStatus: this.item.documentStatus });
      }
    });
  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      stockType: new FormControl(null),
      documentDate: new FormControl(''),
      documentStatus: new FormControl('', Validators.required),
      sourceStore: new FormControl('', Validators.required),
      destinationStore: new FormControl('', Validators.required),
      requestedBy: new FormControl(''),
      facilityId: new FormControl('', Validators.required),
      remarks: new FormControl('')
    });
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.stocktransferrequestitemdetail.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("GoodsReceipt.ItemRequired"));
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    console.log(this.item)
    if (this.isEdit && this.item.stocktransferrequestitemdetail.length > 0 && this.item.stocktransferrequestitemdetail.some(x => x.itemRequestStatus == 'PENDING')) {
      this.item.documentStatus = 'DOCUMENTPARTIALAPPROVED';
    }

    if (this.isEdit && this.item.stocktransferrequestitemdetail.length > 0 && !this.item.stocktransferrequestitemdetail.some(x => x.itemRequestStatus == 'PENDING')) {
      this.item.documentStatus = 'DOCUMENTAPPROVED';
    }

    if(this.item.id) {
      this.stockTransferRequestService.update(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    } else {
      this.stockTransferRequestService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }


  onBackClick() {
    this.router.navigate(["inventory/stocktransferrequest"]);
  }

  onTabClick(event) {
    if(!this.formGroup.invalid) {
      this.selectedtabIndex = event.index;
    }
    else {
      this.formGroup.markAllAsTouched();
      this.selectedtabIndex = 0;
    }
  }

  @HostListener('document:keydown.control.s', ['$event'])
  handleSaveShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.save({ target: document.createElement('button') });
  }

  @HostListener('document:keydown.escape', ['$event'])
  @HostListener('document:keydown.alt.shift.x', ['$event'])
  handleCancelShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.onBackClick();
  }

}
