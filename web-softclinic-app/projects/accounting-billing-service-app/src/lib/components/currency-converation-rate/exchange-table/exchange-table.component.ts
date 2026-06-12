import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { CurrencyConverationRateModel } from "../../../models/currency-converation-rate-model";
import { ExchangeDetailModel } from "../../../models/exchange-detail-model";
import { CurrencyConverationRateService } from "../../../services/currency-conversation-rate-service";
import { SharedService } from "../../../services/shared.service";
import { CurrencyConverationRateComponent } from "../currency-converation-rate.component";

@Component({
  selector: "acc-exchange-table",
  templateUrl: "./exchange-table.component.html",
  styleUrls: ["./exchange-table.component.scss"],
})
export class ExchangeTableComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() item: CurrencyConverationRateModel[];
  @Output() onExchangeEdit = new EventEmitter<any>();
  @Output() disableButton = new EventEmitter<any>();
  @Output() parentFun: EventEmitter<{ approvedby: any; approvedat: any }> =
    new EventEmitter();
  BaseCurrencyData: any = [];
  @Input() facilityId: string;
  edit: string = "";
  delete: string = "";
  @Input() tableListName: string = "Exchange-Rate-List";
  constructor(
    private currencyConverationRateService: CurrencyConverationRateService,
    private router: Router,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.authorized == true) {
          return false;
        } else {
          return true;
        }
      },
    },
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.authorized == true) {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // }
  ];

  redirectToEdit(row: CurrencyConverationRateModel) {
    this.onExchangeEdit.emit(row);
  }
  deleteItem(row: any) {
    var id = row.id;
    this.currencyConverationRateService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.facilityId;
          this.currencyConverationRateService
            .getcurrencyconversationrates(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  let ondisble = this.disableButton;
                  let disauth: boolean;
                  response.body.forEach(
                    (element: CurrencyConverationRateModel) => {
                      element.fromCurrencyValue =
                        element.fromCurrencyValue / element.toCurrencyValue;
                      const BaseCurrency = this.BaseCurrencyData.find(
                        (x) => x.id === element.toCurrencyCode
                      );

                      if (BaseCurrency) {
                        element.toCurrencyName = BaseCurrency.name;
                      }
                      if (element.authorized === true) {
                        element.status = "Autorized";
                      } else {
                        element.status = "UnAuthorized";
                      }

                      if (element.authorized === false) {
                        disauth = element.authorized;
                        ondisble.emit(disauth);
                      }
                    }
                  );
                  resolve(response);
                  this.item = response.body;
                  var test = this.item.filter((a) => a.authorized == true);
                  this.parentFun.emit({
                    approvedby: test[test.length - 1].approvedBy,
                    approvedat: test[test.length - 1].approvedAt,
                  });
                })
                .catch((reason) => {
                  reject(reason);
                });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  // onFilterSelect(event: any) {
  //   const selectedColumn = event.selected as CommonDropdownModel;
  //   if(event.columnName === 'code') {
  //     if (selectedColumn)
  //       this.selectedCodeId = selectedColumn.id;
  //     else
  //       this.selectedCodeId = '';
  //   }
  //   if(event.columnName === 'displayName') {
  //     if (selectedColumn)
  //       this.selectedNameId = selectedColumn.id;
  //     else
  //       this.selectedNameId = '';
  //   }
  //   this.tableComponent.refresh();
  // }parentFun

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.BaseCurrencyData || current.BaseCurrencyData.length == 0) {
        Promise.all<any>([this.sharedService.getcurrencylist("", "")]).then(
          function (response: any) {
            current.BaseCurrencyData = response[0].value;
            resolve();
          }
        );
      } else {
        resolve();
      }
    });
  }
}
