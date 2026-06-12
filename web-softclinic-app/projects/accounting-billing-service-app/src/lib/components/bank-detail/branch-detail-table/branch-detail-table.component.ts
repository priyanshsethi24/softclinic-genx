import {
  Component,
  OnInit,
  Output,
  Input,
  EventEmitter,
  ViewChild,
} from "@angular/core";
import {
  TableComponent,
  TableActionColumn,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { BranchDetailModel } from "../../../models/branch-detail-mode";
import { BankService } from "../../../services/bank-service";

@Component({
  selector: "acc-branch-detail-table",
  templateUrl: "./branch-detail-table.component.html",
  styleUrls: ["./branch-detail-table.component.scss"],
})
export class BranchDetailTableComponent implements OnInit {
  @Input() tableListName: string = "Branch-detail-list";
  @Input() item: BranchDetailModel[];
  @Output() onBranchEdit = new EventEmitter<any>();
  accountTypeData: any = [];
  edit: string = "";
  delete: string = "";

  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  constructor(
    private bankService: BankService,
    public common: CommonMethod,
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
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row);
    //   },
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // }
  ];

  redirectToEdit(row: BranchDetailModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onBranchEdit.emit(row);
  }

  deleteItem(row: BranchDetailModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.item.forEach((element: BranchDetailModel) => {
                const accountType = this.accountTypeData.find(
                  (x) => x.id === element.accountType
                );

                if (accountType) {
                  element.accountTypeName = accountType.displayName;
                }
              });
              resolve(this.item);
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
      if (!current.accountTypeData || current.accountTypeData.length == 0) {
        Promise.all<any>([this.bankService.fetch_Enum("AccountType")]).then(
          function (response) {
            current.accountTypeData = response;
            resolve();
          }
        );
      } else {
        resolve();
      }
    });
  }
}
