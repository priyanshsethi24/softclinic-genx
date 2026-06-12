import { Component, Input, OnInit, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  ItemDetailModel,
  PORequisitionModel,
} from "../../../models/po-requisition-model";
import { Observable, Subject } from "rxjs";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { SharedService } from "../../../services/shared.service";
import { PORequisitionService } from "../../../services/po-requisition-service";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
} from "rxjs/operators";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";

@Component({
  selector: "invt-po-requisition-item-list",
  templateUrl: "./po-requisition-item-list.component.html",
  styleUrls: ["./po-requisition-item-list.component.css"],
})
export class PoRequisitionItemListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "PO-Requisition-Item-list";

  @Input() item: ItemDetailModel[];
  @Input() allitem: PORequisitionModel;
  @Input() isEdit: any = false;

  itemInfo: ItemDetailModel = new ItemDetailModel();
  uomData: any;
  adjustmentData: any;
  isApprovedQuantityVisible: boolean = false;

  batchData: any;
  invName: string;
  submitted: boolean = false;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  tempitem: ItemDetailModel[] = [];
  itemList: CommonDropdownModel[] = [];

  IsEditMode: boolean;
  edititemIndex: number = 0;
  directIndex: number = 0;
  editItemData: any;
  showAvailableCol: boolean = true;
  tempFlag: boolean = false;

  formGroup = new FormGroup({
    itemId: new FormControl("", Validators.required),
    itemName: new FormControl(""),
    requestQty: new FormControl("", Validators.required),
    approvedQty: new FormControl(""),
    reason: new FormControl(""),
  });

  constructor(
    public common: CommonMethod,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public poRequisitionService: PORequisitionService
  ) {}

  ngOnInit(): void {
    console.log("Component called");
    console.log(this.isEdit);
    if (
      this.isEdit == false &&
      this.allitem.documentStatus === "DOCUMENTAPPROVED"
    ) {
      this.isApprovedQuantityVisible = true;
    }
    if (this.isEdit) {
      this.formGroup.controls["approvedQty"].setValidators([
        Validators.required,
      ]);
      this.formGroup.controls["requestQty"].setValidators(null);
      this.formGroup.controls["itemId"].disable();
      this.formGroup.updateValueAndValidity();
    }
    if (!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
  }

  setItem(data) {
    this.item = data;
    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise(async (resolve, reject) => {
          this.item = this.item.sort((a, b) => a.srNo - b.srNo);
          var items = this.item.map((x) => x.itemId);
          var alluoms = this.item.map((x) => x.uomId);

          if (alluoms.length > 0) {
            await this.BindMasterData(alluoms, items);
          }

          if (this.isEdit) {
            if (this.allitem.documentStatus === "DOCUMENTAPPROVED") {
              await this.processItems(true);
              resolve(
                this.tempFlag
                  ? this.item.filter((x) => x.itemRequestStatus !== "PENDING")
                  : this.item
              );
            }
            if (this.allitem.documentStatus === "DOCUMENTPARTIALAPPROVED") {
              if (this.tempFlag === false && this.tempitem.length === 0) {
                this.tempitem = this.item.filter(
                  (x) => x.itemRequestStatus === "PENDING"
                );
              }
              console.log(this.tempitem);
              await this.processItems(true, this.tempitem);
              console.log(this.tempitem);
              resolve(
                this.tempFlag
                  ? this.tempitem.filter(
                      (x) => x.itemRequestStatus !== "PENDING"
                    )
                  : this.tempitem
              );
            }
          } else {
            await this.processItems(false);
            resolve(this.item);
          }
        })
    );
  }

  private BindMasterData(alluoms, items): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.getBaseUOMList(
          "uomTypeId eq 'INVENTORYUOM' and id in (" + alluoms + ")",
          "id,name,displayName",
          true
        ),
        this.sharedService.getItemsData(
          "id in (" + items + ")",
          "id,displayName,name,code"
        ),
      ]).then(function (response: any) {
        current.uomData = response[0].value;
        current.editItemData = response[1].value;
        resolve();
      });
    });
  }

  private processItems(checkCondition, items = this.item) {
    items.forEach((element) => {
      const uom = this.uomData.find((x) => x.id === element.uomId);
      if (uom) {
        element.uomName = uom.displayName;
      }
      const itemname = this.editItemData.find((x) => x.id === element.itemId);
      if (itemname) {
        element.itemName = itemname.displayName;
        element.itemCode = itemname.code;
      }
      element.directEdit = element.srNo - 1;

      if (checkCondition == true && this.tempFlag === false) {
        element.approvedQty = element.requestQty;
        element.itemRequestStatus = "APPROVED";
        element.approvedByUserId = this.common.getTokenValue("UserId");
        element.approvedDateTime = new Date();
      }

      if (element.itemRequestStatus == "REJECTED") {
        element.colorCode = "#f96767";
      } else {
        element.colorCode = null;
      }
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  onItemChange(event) {
    this.itemInfo.itemId = event.item.itemId;
    this.itemInfo.uomId = event.item.trackUomCode;
    this.batchData = [];
    this.itemInfo.requestQty = 0;
    if (this.itemInfo.itemId) {
      this.poRequisitionService
        .getItemPreviousRequest(event.item.itemId, this.allitem.store)
        .then((res) => {
          console.log(res);
          if (res && res != null && res.length > 0) {
            let code = res.map((x) => x.code).join(",");
            Swal.fire({
              title: "Are you sure?",
              text: `Item already pending in request ${code}`,
              icon: "warning",
              showCancelButton: true,
              confirmButtonColor: "#3085d6",
              cancelButtonColor: "#d33",
              confirmButtonText: "Ok!",
            }).then((result) => {
              this.addItem(event);
            });
          } else {
            this.addItem(event);
          }
        });
    }
  }

  addItem(event) {
    if (event["item"]["id"]) {
      this.itemInfo.itemId = event["item"]["itemId"];
      this.itemInfo.itemCode = event["item"]["code"];
      this.itemInfo.itemName = event["item"]["name"];
    } else {
      this.itemInfo.itemId = event.item.inventoryId;
      this.itemInfo.itemCode = event.item.code;
      this.itemInfo.itemName = event.item.name;
    }

    this.sharedService
      .getClostingStock(
        "storeId eq " +
          this.allitem.store +
          " and facilityId eq " +
          this.allitem.facilityId +
          " and itemId eq " +
          event.item.itemId,
        "*",
        false
      )
      .then((response: any) => {
        if (response.value.length > 0) {
          this.itemInfo.stockAvailableQty = 0;
          const today = new Date();
          response.value.forEach((element) => {
            if (element.expiryDate && new Date(element.expiryDate) >= today) {
              this.itemInfo.stockAvailableQty += element.closingstockQuantity;
            }
          });
        } else {
          this.itemInfo.stockAvailableQty = 0;
        }
      });
  }

  formatter(value: any) {
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }

  onTextValueChange(field) {
    if (field.text == "approvedQty") {
      if (Number(field.value) > Number(this.itemInfo.requestQty)) {
        this.formValidationService.showFailerToast(
          this.translationService.translate(
            "StockAdjustment.BatchQuantityCheck"
          )
        );
        return;
      } else {
        this.itemInfo[field.text] = field.value;
      }
    } else {
      this.itemInfo[field.text] = field.value;
    }
  }

  onTextAreaValueChange(field) {
    this.itemInfo[field.text] = field.value;
  }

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
    {
      icon: "delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 3
          ? []
          : new Promise((resolve, reject) => {
              term = term.toLowerCase();
              if (!this.allitem.store || !this.allitem.facilityId) {
                this.formValidationService.showFailerToast(
                  this.translationService.translate(
                    "StockAdjustment.AnyItemCategory"
                  )
                );
                return;
              }
              this.BindMasterSearchData(term).then(() => {
                resolve(this.itemList);
                return this.itemList;
              });
            })
      ),
      catchError(() => {
        return [];
      })
    );

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([this.sharedService.getItem(term)]).then(function (
        response: any
      ) {
        current.itemList = response[0].body;
        resolve();
      });
    });
  }

  redirectToEdit(row: ItemDetailModel) {
    this.tempFlag = true;
    this.IsEditMode = true;
    this.itemInfo = row;
    this.invName = row.itemName;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    this.item.forEach((s) => (s.iseditmode = false));
    this.item[this.edititemIndex].iseditmode = true;
  }

  deleteItem(row: ItemDetailModel) {
    let index = this.item.findIndex((x) => x == row);
    if (this.isEdit) {
      this.tempFlag = true;
      this.item[index].itemRequestStatus = "PENDING";
      this.item[index].approvedQty = 0;
      this.item[index].approvedByUserId =
        "00000000-0000-0000-0000-000000000000";
      this.item[index].approvedDateTime = undefined;
    } else {
      this.item.splice(index, 1);
      while (index + 1 <= this.item.length) {
        this.item[index].srNo = this.item[index].directEdit;
        this.item[index].directEdit = this.item[index].directEdit - 1;
        this.directIndex = this.directIndex - 1;
        index = index + 1;
      }
    }

    this.tableComponent.refresh();
  }

  save(event) {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.addNewItem();
  }

  addNewItem() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (this.itemInfo.itemId == undefined) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "StockConsumptionRequest.ItemSelectionValidation"
        )
      );
      return;
    }

    if (
      !this.IsEditMode &&
      this.item?.find((x) => x.itemId == this.itemInfo.itemId)
    ) {
      this.formValidationService.showFailerToast(
        this.translationService.translate(
          "StockConsumptionRequest.ItemValidation"
        )
      );
      return;
    }

    if (this.itemInfo?.requestQty <= 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PORequisition.RequestQtyValidation")
      );
      return;
    }

    if (this.itemInfo?.approvedQty < 0) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PORequisition.Invalidqty")
      );
      return;
    }

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.itemInfo;
      this.item[this.edititemIndex].iseditmode = false;
      this.IsEditMode = false;
      if (this.isEdit) {
        if (Number(this.item[this.edititemIndex].approvedQty) <= 0) {
          this.item[this.edititemIndex].itemRequestStatus = "REJECTED";
        } else {
          this.item[this.edititemIndex].itemRequestStatus = "APPROVED";
        }
        this.item[this.edititemIndex].approvedByUserId =
          this.common.getTokenValue("UserId");
        this.item[this.edititemIndex].approvedDateTime = new Date();
      }
      this.itemInfo = new ItemDetailModel();
    } else {
      this.itemInfo.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.itemInfo.srNo = this.directIndex;
      this.itemInfo.requestBy = this.common.getTokenValue("UserId");
      this.itemInfo.itemRequestStatus = "PENDING";
      this.item.push(this.itemInfo);
    }
    this.tableComponent.refresh();
    this.itemInfo = new ItemDetailModel();
    this.invName = "";
    this.submitted = false;
  }
}
