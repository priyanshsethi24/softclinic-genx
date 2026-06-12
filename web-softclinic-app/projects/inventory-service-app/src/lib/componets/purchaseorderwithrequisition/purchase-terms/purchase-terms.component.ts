import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  PurchaseOrderModel,
  TermDetailModel,
} from "../../../models/purchase-order-model";
import { PurchaseOrderService } from "../../../services/purchase-order-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "invt-purchase-terms",
  templateUrl: "./purchase-terms.component.html",
  styleUrls: ["./purchase-terms.component.css"],
})
export class PurchaseTermsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input() tableListName: string = "Purchase-Terms-list";
  @Input() item: TermDetailModel[];
  @Input() allitem: PurchaseOrderModel;
  @Input() itemcheck: PurchaseOrderModel;
  additem: TermDetailModel = new TermDetailModel();

  submitted = false;
  termTypeData: any;
  IsEditMode: boolean;
  edititemIndex: number = 0;
  directIndex: number = 0;

  formGroup = new FormGroup({
    termName: new FormControl("", Validators.required), //Validators.required
    termType: new FormControl("", Validators.required),
  });

  constructor(
    public common: CommonMethod,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public purchaseOrderService: PurchaseOrderService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData().then(() => {
            this.item.forEach((element) => {
              const uom = this.termTypeData.find(
                (x) => x.id == element.termType
              );
              if (uom) {
                element.termTypeName = uom.displayName;
              }
            });
          });
          resolve(this.item);
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedService.fetch_Enum_From_stockIssueMethod("TermType"),
      ]).then(function (response: any) {
        current.termTypeData = response[0];
        resolve();
      });
    });
  }

  public actionColumns: TableActionColumn[] = [
    /*{
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        //this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },*/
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

  onTextValueChange(field) {
    this.additem[field.text] = field.value;
  }

  onTypeSelect(event) {
    this.additem.termType = event;
  }

  getItem(): TermDetailModel[] {
    return this.item;
  }

  setItem(data) {
    this.item = data;
    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  deleteItem(row: TermDetailModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
    //this.stockConsumptionService.deletePurchaseItem.next(index);
  }

  addTermItem(event) {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.additem;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.additem.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.item.push(this.additem);
    }

    //this.stockConsumptionService.itemInfoDetails.next(this.item);
    this.tableComponent.refresh();
    this.additem = new TermDetailModel();
    this.submitted = false;
  }
}
