import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
  CommonDropdownModel,
  FormValidationService,
  TableComponent,
} from "pck-general-components";
import { PurchaseReturnItemDetailsModel } from "../../../models/purchase-return-model";
import { PurchaseReturnService } from "../../../services/purchase-return-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "invt-view-purchase-return",
  templateUrl: "./view-purchase-return.component.html",
  styleUrls: ["./view-purchase-return.component.css"],
})
export class ViewPurchaseReturnComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "View-Purchase-Return-list";
  item: PurchaseReturnItemDetailsModel[];
  purchaseId: string;
  data: PurchaseReturnItemDetailsModel[] = [];
  uomData: any = [];
  itemData: any = [];
  storeData: any = [];
  storeId: string;

  constructor(
    public sharedservice: SharedService,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    private purchaseReturnService: PurchaseReturnService,
    private router: Router
  ) {}

  ngOnInit(): void {
    //this.item = new PurchaseReturnItemDetailsModel();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      this.purchaseId = id;

      this.purchaseReturnService
        .getPurchaseReturnData(this.purchaseId)
        .then((response) => {
          this.item = response.purchaseitemdetail;
          this.storeId = response.storeId;
          this.bindCompo();
        });
    });
  }

  public bindCompo() {
    this.tableComponent.bind(
      () =>
        new Promise((resolve, reject) => {
          var items = this.item.map((x) => x.itemId);
          var alluoms = this.item.map((x) => x.uomId);

          this.BindMasterData(items, alluoms)
            .then(() => {
              this.item.forEach((element) => {
                const uom = this.uomData.find((x) => x.id == element.uomId);
                if (uom) {
                  element.uomName = uom.displayName;
                }

                const itemInfo = this.itemData.find(
                  (x) => x.id == element.itemId
                );
                if (itemInfo) {
                  element.itemName = itemInfo.displayName;
                }

                if (this.storeId) {
                  const storeinfo = this.storeData.find(
                    (x) => x.id == this.storeId
                  );
                  if (storeinfo) {
                    element.storeName = storeinfo.displayName;
                  }
                }
              });
              resolve(this.item);
              //this.disable();
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
    this.tableComponent.refresh();
  }

  private BindMasterData(itemsId, uomids): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getItemsData(
          "id in (" + itemsId + ")",
          "id,displayName,name,code"
        ),
        this.sharedservice.getBaseUOMList(
          "uomTypeId eq 'INVENTORYUOM' and id in (" + uomids + ")",
          "id,name,displayName",
          true
        ),
        this.sharedservice.getStoreMaster("", ""),
      ]).then(function (response: any) {
        current.itemData = response[0].value;
        current.uomData = response[1].value;
        current.storeData = response[2].value;
        resolve();
      });
    });
  }

  onBackClick() {
    this.router.navigate(["inventory/purchasereturn/"]);
  }
}
