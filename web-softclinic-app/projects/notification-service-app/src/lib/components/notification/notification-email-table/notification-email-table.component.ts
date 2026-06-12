import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import {
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { EmailModel } from "../../../models/notification-model";
import { NotificationService } from "../../../services/notification-service";

@Component({
  selector: "noti-notification-email-table",
  templateUrl: "./notification-email-table.component.html",
  styleUrls: ["./notification-email-table.component.scss"],
})
export class NotificationEmailTableComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Output() onEmailEdit = new EventEmitter<any>();
  @Input() tableListName: string = "Notification-Email-List";
  @Input() item: EmailModel[];
  edit: string = "";
  emailTypeData: any = [];
  emailNameData: any = [];
  constructor(
    public translationService: ResourceTranslationService,
    private notificationService: NotificationService,
    public common: CommonMethod
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.item.forEach((element: EmailModel) => {
                const type = this.emailTypeData.find(
                  (x) => x.id === element.type
                );

                if (type) {
                  element.typeName = type.name;
                }
                const emailName = this.emailNameData.find(
                  (x) => x.id === element.name
                );

                if (emailName) {
                  element.displayName = emailName.name;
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

      Promise.all<any>([
        this.notificationService.fetch_Enum("EmailTypeList"),
        this.notificationService.fetch_Enum("PortalList"),
      ]).then(function (response) {
        current.emailTypeData = response[0];
        current.emailNameData = response[1];
        resolve();
      });
    });
  }

  redirectToEdit(row: EmailModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onEmailEdit.emit(row);
  }

  deleteItem(row: EmailModel) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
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
}
