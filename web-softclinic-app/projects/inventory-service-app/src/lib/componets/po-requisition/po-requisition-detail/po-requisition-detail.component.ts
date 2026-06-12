import { Component, OnInit, ViewChild } from '@angular/core';
import { PoRequisitionItemListComponent } from '../po-requisition-item-list/po-requisition-item-list.component';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { PORequisitionModel } from '../../../models/po-requisition-model';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { ActivatedRoute, Router } from '@angular/router';
import { PORequisitionService } from '../../../services/po-requisition-service';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'invt-po-requisition-detail',
  templateUrl: './po-requisition-detail.component.html',
  styleUrls: ['./po-requisition-detail.component.css']
})
export class PoRequisitionDetailComponent implements OnInit {

  private itemListComponent: PoRequisitionItemListComponent;

  @ViewChild('itemDetail') set objectiveSearchcontent(content: PoRequisitionItemListComponent) {
    if (content && !this.itemListComponent) {
      this.itemListComponent = content;
    }
  }

  poRequisition: string;
  itemTab: string;
  submitted: boolean = false;

  formGroup: FormGroup;
  item: PORequisitionModel = new PORequisitionModel();
  showSubmitButton: boolean = true;
  isEdit: any = false;
  selectedtabIndex: any = 0;

  constructor(public translationService: ResourceTranslationService,
    private router: Router,
    private route: ActivatedRoute,
    public poRequisitionService: PORequisitionService,
    private formValidationService: FormValidationService) { }

  ngOnInit(): void {
    this.poRequisition = this.translationService.translate("PORequisition.Title");
    this.itemTab = this.translationService.translate("StockTransfer.ItemDetails");
    this.BindFormgroup();

    this.route.params.subscribe((params) => {
      var id = params["id"];
      var edit = params["isEdit"];
      this.isEdit = edit == "true" ? true : false;
      if (id) {
        this.showSubmitButton = edit == "true" ? true : false;
        this.poRequisitionService.getStockData(id).then((response: any) => {
          this.item = response;
          if (this.isEdit && this.item.documentStatus == 'DOCUMENTSUBMITTED') {
            this.item.documentStatus = 'DOCUMENTAPPROVED';
          }
          this.item.poRequisitionItemDetail = response.poRequisitionItemDetail;
          this.itemListComponent?.setItem(response.poRequisitionItemDetail);
        });
      }
    });
  }

  BindFormgroup() {
    this.formGroup = new FormGroup({
      Code: new FormControl(""),
      stockType: new FormControl(null),
      documentDate: new FormControl(''),
      documentStatus: new FormControl('', Validators.required),
      store: new FormControl('', Validators.required),
      requestedBy: new FormControl(''),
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
    if (this.formGroup.invalid) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    if (this.item.poRequisitionItemDetail.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("GoodsReceipt.ItemRequired"));
      (buttonElement as HTMLElement).removeAttribute('disabled');
      (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
    }

    console.log(this.item)
    if (this.isEdit && this.item.poRequisitionItemDetail.length > 0 && this.item.poRequisitionItemDetail.some(x => x.itemRequestStatus == 'PENDING')) {
      this.item.documentStatus = 'DOCUMENTPARTIALAPPROVED';
    }

    if (this.isEdit && this.item.poRequisitionItemDetail.length > 0 && !this.item.poRequisitionItemDetail.some(x => x.itemRequestStatus == 'PENDING')) {
      this.item.documentStatus = 'DOCUMENTAPPROVED';
    }

    if (this.item.id) {
      this.poRequisitionService.update(this.item).then(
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
      this.poRequisitionService.create(this.item).then(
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
    this.router.navigate(["inventory/porequisition"]);
  }

  onTabClick(event) {
    if (!this.formGroup.invalid) {
      this.selectedtabIndex = event.index;
    }
    else {
      this.formGroup.markAllAsTouched();
      this.selectedtabIndex = 0;
    }
  }

}
