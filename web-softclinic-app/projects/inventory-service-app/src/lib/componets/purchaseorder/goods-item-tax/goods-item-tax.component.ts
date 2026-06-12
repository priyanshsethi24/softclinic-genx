import { DecimalPipe } from "@angular/common";
import { Component, EventEmitter, Input, OnInit, Output } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { Observable, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import { ItemSaveTaxSaveModel } from "../../../models/goods-receipt-model";
import { GoodsReceiptService } from "../../../services/goodsreceipt-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "invt-goods-item-tax",
  templateUrl: "./goods-item-tax.component.html",
  styleUrls: ["./goods-item-tax.component.css"],
})
export class GoodsItemTaxComponent implements OnInit {
  @Input() item: ItemSaveTaxSaveModel;
  @Input() backdata: any;
  @Output() closeModal = new EventEmitter<any>();
  @Output() onGetdata = new EventEmitter<any>();

  categoryData: CommonDropdownModel[] = [];
  uomData: any;
  taxData: any;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  trackUOMName: string;
  submitted: boolean = false;
  disableTax: boolean = false;
  facilityData: any;

  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = [
    "Backspace",
    "Tab",
    "End",
    "Home",
    "ArrowLeft",
    "ArrowRight",
    "Del",
    "Delete",
  ];

  formGroup = new FormGroup({
    itemId: new FormControl(""),
    itemName: new FormControl(""),
    facilityId: new FormControl(""),
    uomName: new FormControl("", Validators.required),
    categoryId: new FormControl("", Validators.required),
    taxStructureId: new FormControl("", Validators.required),
    standardTaxValue: new FormControl("", Validators.required), //[Validators.maxLength(10), Validators.required, Validators.pattern("^[0-9]+$")]
  });

  constructor(public sharedservice: SharedService,
    private _decimalPipe: DecimalPipe,
    public goodsReceiptService: GoodsReceiptService,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    console.log(this.item);
    console.log(this.backdata);
    this.item.facilityId = this.backdata.facilityId;
    this.item.batchTracked = true;
    this.BindMasterData();
  }

  get f() {
    return this.formGroup.controls;
  }

  onTrackUomCodeChange(event) {
    console.log(event);
    this.item.uomId = event.item.id;
  }

  onCategoryChange(id) {
    this.item.categoryId = id;
    this.sharedservice
      .getItemTax(
        this.backdata.facilityId,
        this.item.itemId,
        "BOTH",
        this.item.categoryId
      )
      .then((response) => {
        if(response.body[0]) {
          this.item.taxStructureId = response.body[0].taxComponentId;
          this.item.standardTaxValue = response.body[0].standardTaxValue;
          this.formGroup.controls["standardTaxValue"].setValue(
            this.item.standardTaxValue
          );
          this.formGroup.controls["taxStructureId"].setValue(
            this.item.taxStructureId
          );

          this.disableTax = true;
          this.item.changeTax = false;
        } else {
          this.disableTax = false;
          this.item.changeTax = true;
        }
        //this.itemStock.taxPercent = this.taxPercentage;
      });
  }

  onBatchTrackCheck(event) {
    if(event.checked == false) {
      this.item.batchTracked = false;
    } else {
      this.item.batchTracked = true;
    }
  }

  onChangeTaxStructure(event) {
    this.item.taxStructureId = event;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onFacilitySelection(event) {
    this.item.facilityId = event;
  }

  onChangeTaxCheck(event) {
    if(event.checked == false) {
      this.item.changeTax = false;
      this.item.isTaxAvailable = true;
    } else {
      this.item.changeTax = true;
      this.disableTax = false;
      this.item.isTaxAvailable = false;
    }
  }

  numberOnly(event) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [
      current.slice(0, position),
      event.key == "Decimal" ? "." : event.key,
      current.slice(position),
    ].join("");
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getItemsCategoryData("groups eq false", ""),
        //this.sharedservice.getBaseUOMList("uomTypeId eq 'INVENTORYUOM'", "id,name,displayName", true),
        this.sharedservice.gettaxs("", ""),
        this.sharedservice.getFacilityList("", ""),
      ]).then(function (response: any) {
        current.categoryData = response[0].value;
        //current.uomData = response[1].value;
        current.taxData = response[1].value;
        current.facilityData = response[2].value;
        resolve();
      });
    });
  }

  uomSearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 2
          ? []
          : new Promise((resolve, reject) => {
            term = term.toLowerCase();
            this.BindMasterUOM(term).then(() => {
              resolve(this.uomData);
              return this.uomData;
            });
          })
      ),
      catchError(() => {
        //this.searchFailed = true;
        ////this.searching = false;
        return [];
      })
    );

  private BindMasterUOM(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getBaseUOMList(
          "uomTypeId eq 'INVENTORYUOM' and contains(tolower((name)),tolower('" +
          term +
          "'))",
          "id,name,displayName",
          true
        ),
      ]).then(function (response: any) {
        current.uomData = response[0].value;
        resolve();
      });
    });
  }

  formatter(value: any) {
    if(value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    this.item.applicableTo = "BOTH";
    this.item.inventoryMaintained = true;
    if(this.item.itemId) {
      this.goodsReceiptService.createItemSave(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.onGetdata.emit(this.item);
          this.closeModal.emit();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  onBackClick() {
    this.closeModal.emit();
  }
}
