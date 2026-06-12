import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { elementAt } from "rxjs/operators";
import { CurrencyConverationRateModel } from "../../../models/currency-converation-rate-model";
import { CurrencyConverationRateService } from "../../../services/currency-conversation-rate-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "acc-audit-table",
  templateUrl: "./audit-table.component.html",
  styleUrls: ["./audit-table.component.scss"],
})
export class AuditTableComponent implements OnInit {
  @Input() tableListName: string = "Currency-Converation-Rate-audit-list";
  @ViewChild("auditTable", { static: true })
  public tableComponent: TableComponent;
  @Input() item: CurrencyConverationRateModel[];
  @Output() onExchangeEdit = new EventEmitter<any>();
  UserData: any = [];
  ModifiedUserData: any = [];
  public docStatus: any;
  selectedDate: string = "";

  constructor(
    private currencyConverationRateService: CurrencyConverationRateService,
    private sharedService: SharedService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedDate;
          this.currencyConverationRateService
            .getauditinfo(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData().then(() => {
                response.body.forEach(
                  (element: CurrencyConverationRateModel) => {
                    const uname = this.UserData.find(
                      (x) => x.id === element.createdBy
                    );

                    if (uname) {
                      element.createdByName = uname.displayName;
                    }
                    const modifiedUserName = this.UserData.find(
                      (x) => x.id === element.lastModifiedBy
                    );

                    if (modifiedUserName) {
                      element.modifiedByName = modifiedUserName.displayName;
                    }
                  }
                );
                resolve(response);
              });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.UserData ||
        current.UserData.length == 0 ||
        !current.ModifiedUserData ||
        current.ModifiedUserData.length == 1
      ) {
        Promise.all<any>([
          this.sharedService.getuserlist("name", "name", ""),
        ]).then(function (response: any) {
          current.UserData = response[0];
          current.ModifiedUserData = response[0];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "createdAt") {
      if (selectedColumn) this.selectedDate = selectedColumn.id;
      else this.selectedDate = "";
    }
    this.tableComponent.refresh();
  }
}
