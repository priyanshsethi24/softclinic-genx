import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  BillingDetailModel,
  PurchaseOrderModel,
} from "../../../models/purchase-order-model";
import { PurchaseOrderService } from "../../../services/purchase-order-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "invt-purchase-biiling-details",
  templateUrl: "./purchase-biiling-details.component.html",
  styleUrls: ["./purchase-biiling-details.component.css"],
})
export class PurchaseBiilingDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Purchase-Biiling-Details-list";

  @Input() item: BillingDetailModel[];
  @Input() formGroup: FormGroup;
  @Input() itemcheck: PurchaseOrderModel;
  edititem: BillingDetailModel;

  modalReference: NgbModalRef;
  currencyData: any;

  constructor(
    public translationService: ResourceTranslationService,
    public purchaseOrderService: PurchaseOrderService,
    private formValidationService: FormValidationService,
    public sharedservice: SharedService,
    public common: CommonMethod
  ) {
    this.purchaseOrderService.billingInfoDetail.subscribe((value) => {
      this.addItemToBilling(value);
    });
  }

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    this.prepareDataSource();
    console.log(this.item);
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.removeBillItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  create() {
    console.log(this.itemcheck);
    if (!this.itemcheck.facilityId) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("PurchaseOrder.FacilityReq")
      );
      return;
    }
    this.edititem = new BillingDetailModel();
    this.Modalpopup();
  }

  redirectToEdit(row) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.edititem = row;
    console.log(this.edititem);
    this.edititem.iseditmode = true;
    this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  OnModalContentClose(event) {
    if (event == "close") {
      this.modalReference.close();
    }
    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ItemMasterData().then(() => {
            console.log(this.item);
            this.item.forEach((element) => {
              const currName = this.currencyData.find(
                (x) => x.id == element.currencyId
              );
              if (currName) {
                element.currencyName = currName.displayName;
              }
            });
          });

          resolve(this.item);
        })
    );
  }

  private ItemMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getBaseCurrencyList("", ""),
      ]).then(function (response: any) {
        current.currencyData = response[0].value;
        resolve();
      });
    });
  }

  getItem(): BillingDetailModel[] {
    return this.item;
  }

  setItem(data) {
    this.item = data;
    this.prepareDataSource();
    this.tableComponent.refresh();
  }

  addItemToBilling(data) {
    console.log(data);
    var editindex = this.item.findIndex((x) => x == data);
    if (editindex >= 0) {
      this.item[editindex] = data;
    } else {
      this.item.push(data);
    }
  }

  removeBillItem(row) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }
}
