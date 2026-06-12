import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RejectedResponse } from 'pck-api';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { AdvanceDetailModel, BillingDetailModel, PurchaseOrderModel, PurchaseUpdateModel, TermDetailModel } from '../../models/purchase-order-model';
import { PurchaseOrderService } from '../../services/purchase-order-service';
import { PurchaseItemListComponent } from './purchase-item-list/purchase-item-list.component';
import jwt_decode from 'jwt-decode';
import { PurchaseBiilingDetailsComponent } from './purchase-biiling-details/purchase-biiling-details.component';
import { PurchaseTermsComponent } from './purchase-terms/purchase-terms.component';
import { PurchaseorderListComponent } from './purchaseorder-list.component';
import { PurchaseorderrequisitionItemListComponent } from './purchaseorderrequisition-item-list/purchaseorderrequisition-item-list.component';

@Component({
  selector: 'invt-purchaseorder-detail',
  templateUrl: './purchaseorder-detail.component.html',
  styleUrls: ['./purchaseorder-detail.component.css']
})
export class PurchaseorderDetailComponent implements OnInit {

  private purchaseItemListComponent: PurchaseItemListComponent;
  @ViewChild('itemDetail') set objectiveSearchcontent(content: PurchaseItemListComponent) {
    if(content && !this.purchaseItemListComponent) {
      this.purchaseItemListComponent = content;
    }
  }

  private purchaseItemListComponents: PurchaseorderrequisitionItemListComponent;
  @ViewChild('itemDetails') set objectiveSearchcontents(content: PurchaseorderrequisitionItemListComponent) {
    if(content && !this.purchaseItemListComponents) {
      this.purchaseItemListComponents = content;
    }
  }

  private purchaseBiilingDetailsComponent: PurchaseBiilingDetailsComponent;
  @ViewChild('billDetail') set billDetailcontent(content: PurchaseBiilingDetailsComponent) {
    if(content && !this.purchaseBiilingDetailsComponent) {
      this.purchaseBiilingDetailsComponent = content;
    }
  }

  private purchaseTermsComponent: PurchaseTermsComponent;
  @ViewChild('termDetail') set termDetailcontent(content: PurchaseTermsComponent) {
    if(content && !this.purchaseTermsComponent) {
      this.purchaseTermsComponent = content;
    }
  }


  formGroup: FormGroup;
  advanceDetail: FormGroup;
  @Input() item: PurchaseOrderModel;

  generatlTab: string;
  itemTab: string;
  trasnsportTab: string;
  billingTab: string;
  LCTab: string;
  advanceTab: string;
  termsTab: string;
  submitted = false;
  showSubmitButton: boolean = true;
  upArr: PurchaseUpdateModel = new PurchaseUpdateModel;
  loadType: string = '';
  @Output() closeModal = new EventEmitter<any>();
  @Input() routeid: string;
  singlePage: boolean = false;
  isPurchaseOrderRequestScreen: boolean = false;
  disableLoadRequisitionButton: boolean = false;


  constructor(public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private router: Router,
    private route: ActivatedRoute,
    public commonmethod: CommonMethod,
    public purchaseOrderService: PurchaseOrderService) { }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      this.isPurchaseOrderRequestScreen = params['isPurchaseOrderRequestScreen'] == 'true' ? true : false;
    })

    if (this.route.snapshot.url.find(x => x.path == "edit") || this.route.snapshot.url.find(x => x.path == "view")) {
      this.disableLoadRequisitionButton = true
    }

    this.generatlTab = this.translationService.translate("GoodsReceipt.General");
    this.itemTab = this.translationService.translate("GoodsReceipt.ItemDetails");
    this.billingTab = this.translationService.translate("GoodsReceipt.BillingDetails");
    this.LCTab = this.translationService.translate("GoodsReceipt.LCDetails");
    this.advanceTab = this.translationService.translate("GoodsReceipt.AdvanceDetails");
    this.termsTab = this.translationService.translate("PurchaseOrder.TermsDetail");
    this.BindFormgroup();

    this.advanceDetail = this.formGroup.get("advanceDetail") as FormGroup;


    if (this.route.snapshot.url.find(x => x.path == "purchase-order") && (this.route.snapshot.url.find(x => x.path == "create") || this.route.snapshot.url.find(x => x.path == "edit") || this.route.snapshot.url.find(x => x.path == "view"))) {
      this.singlePage = true;
    } else {
      this.singlePage = false;
      this.loadType = 'view';
    }

    this.route.params.subscribe((params) => {
      let id = '';
      if(this.routeid) {
        id = this.routeid;
      } else {
        id = params["id"];
        this.loadType = params['type'];
      }

      if(this.loadType == 'view') {
        this.showSubmitButton = false;
      } else {
        this.showSubmitButton = true;
      }
      if(id) {
        this.purchaseOrderService.getPurchaseReturnData(id).then((response) => {
          this.item = response;
          console.log(response)

          // if (response.startDate.toString() === "0001-01-01T00:00:00") {
          //   this.item.startDate = '';
          // }
          // if (response.endDate.toString() === "0001-01-01T00:00:00") {
          //   this.item.endDate = '';
          // }

          this.item.purchasetermdetail = response.purchasetermdetail;
          this.item.purchaseorderdetail = response.purchaseorderdetail;
          this.item.purchaseAdvanceDetail = response.purchaseAdvanceDetail;
          if(response.purchasebillingdetail.length > 0) {
            this.item.purchasebillingdetail = response.purchasebillingdetail;
            this.purchaseBiilingDetailsComponent.setItem(response.purchasebillingdetail);
          } else {
            this.item.purchasebillingdetail = new Array<BillingDetailModel>();
          }

          this.purchaseItemListComponent.setItem(response.purchaseorderdetail);

        });
      } else {

        console.log("mmmmm=" + this.routeid)

        this.item = new PurchaseOrderModel();
        this.item.purchaseAdvanceDetail = new AdvanceDetailModel();
        this.item.purchasebillingdetail = new Array<BillingDetailModel>();
        this.item.purchasetermdetail = new Array<TermDetailModel>();
        this.isPurchaseOrderRequestScreen ? this.item.purchaseOrderBy = 'REQUEST' : this.item.purchaseOrderBy = 'DIRECT';
      }
    });

  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      //facilityId: new FormControl("", Validators.required),
      storeId: new FormControl("", Validators.required),
      purchaseOrderDate: new FormControl("", Validators.required),
      validityDate: new FormControl("", Validators.required),
      vendorId: new FormControl("", Validators.required),
      purchaseType: new FormControl('', Validators.required),
      organisationId: new FormControl("", Validators.required),
      documentStatus: new FormControl('', Validators.required),
      purchaseOrderType: new FormControl('', Validators.required),
      vendorType: new FormControl('', Validators.required),
      isLetterCredit: new FormControl(null),
      amendmentNo: new FormControl(''),
      vendorAddress: new FormControl(null),
      billTo: new FormControl(null),
      shipTo: new FormControl(null),
      dueDate: new FormControl(null),
      creditDays: new FormControl(null),
      remarks: new FormControl(null),

      letterCreditNumber: new FormControl(null),
      startDate: new FormControl(null),
      endDate: new FormControl(null),
      agentId: new FormControl(null),
      bankAddress: new FormControl(null),
      termRemarks: new FormControl(null),
      advanceDetail: new FormGroup({
        recoveryType: new FormControl(null),
        advancePercentage: new FormControl(null),
        advanceAmount: new FormControl(null),
        advanceCurr: new FormControl(null),
        balanceAmount: new FormControl(null),
        balanceCurr: new FormControl(null),
        amountPaid: new FormControl(null),
        amountCurr: new FormControl(null),
        beneficiaryName: new FormControl(null),
        description: new FormControl(null),
        remarks: new FormControl(null),
      })
    });
  }

  onTabClick(event) {
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(this.isPurchaseOrderRequestScreen) {
      if (this.purchaseItemListComponents.tableComponent.isEditMode()) {
        this.formValidationService.showFailerToast(this.translationService.translate("PORequisition.SaveGrid"));
        return
      }

      this.item.purchaseorderdetail = this.purchaseItemListComponents.getItem();
      if (this.item.purchaseorderdetail.some(x => x.purchaseRate == '0.000' || x.purchaseRate == '0')) {
        this.formValidationService.showFailerToast(this.translationService.translate("PORequisition.PurchaseRateVal"));
        return
      }

      if (this.item.purchaseorderdetail.some(x => x.receivedQty > x.approvedQty)) {
        this.formValidationService.showFailerToast(this.translationService.translate("PORequisition.POQtyValidation"));
        return
      }

      if (this.item.purchaseorderdetail.some(x => x.discountPer && Number(x.discountPer) > 100)) {
        return this.translationService.translate("PORequisition.DiscountPerVal");
      }

      if (this.item.purchaseorderdetail.some(x => x.discountPerTwo && Number(x.discountPerTwo) > 100)) {
        return this.translationService.translate("PORequisition.DiscountPerVal");
      }

      if (this.item.purchaseorderdetail.some(x => x.discountAmount && Number(x.discountAmount) > Number(x.purchaseAmount))) {
        return this.translationService.translate("PORequisition.DiscountAmountVal");
      }

      if (this.item.purchaseorderdetail.some(x => x.discountAmountTwo && Number(x.discountAmountTwo) > Number(x.purchaseAmount))) {
        return this.translationService.translate("PORequisition.DiscountAmountVal");
      }
    }
    else {
      this.item.purchaseorderdetail = this.purchaseItemListComponent.getItem();
    }
    this.item.purchasebillingdetail = this.purchaseBiilingDetailsComponent.getItem();
    this.item.purchasetermdetail = this.purchaseTermsComponent.getItem();
    if(this.item.purchasebillingdetail.length > 0) {
      let sr: number = 1;
      this.item.purchasebillingdetail.forEach((res: any) => {
        res.billSrNo = sr;
        sr++;
      })
    }

    if(this.item.purchasetermdetail.length > 0) {
      let sr1: number = 1;
      this.item.purchasetermdetail.forEach((res: any) => {
        res.srNo = sr1;
        sr1++;
      })
    }

    var token, decoded;
    token = localStorage.getItem("access_token");
    decoded = jwt_decode(token);
    this.item.preparedBy = decoded.UserId;

    console.log(this.formGroup)
    console.log(this.item);

    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);

    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    if(this.item.purchaseorderdetail.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("GoodsReceipt.ItemRequired"));
      (button as HTMLElement).removeAttribute('disabled');
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    else {
      let SrNo = 0;
      this.item.purchaseorderdetail.forEach(x => {
        x.POBillSrno = SrNo + 1;
        SrNo = x.POBillSrno;
      })
    }


    if(this.item.id) {
      this.item.documentStatus = 'DOCUMENTENTRY';
      this.purchaseOrderService.update(this.item).then(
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
      this.purchaseOrderService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
        this.onBackClick();
        },  // 
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    if(this.routeid) {
      this.closeModal.emit();
    } else {
      if(this.isPurchaseOrderRequestScreen) {
        this.router.navigate(["inventory/purchase-order-request"]);
      } else {
        this.router.navigate(["inventory/purchase-order"]);
      }
    }
  }

  updateStatus(event: any) {
    this.upArr.documentStatus = 'DOCUMENTAPPROVED';
    this.purchaseOrderService.updatePurchaseStatus(this.upArr, this.item.id).then((response: any) => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("PurchaseOrder.StatusUpdate")
      );
      if(this.isPurchaseOrderRequestScreen) {
        this.router.navigate(["inventory/purchase-order-request"]);
      }
      else {
        this.router.navigate(["inventory/purchase-order"]);
      }
    });
  }
}
