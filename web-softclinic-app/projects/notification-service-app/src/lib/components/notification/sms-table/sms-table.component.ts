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
import { SmsModel } from "../../../models/notification-model";
import { NotificationService } from "../../../services/notification-service";

@Component({
  selector: "noti-sms-table",
  templateUrl: "./sms-table.component.html",
  styleUrls: ["./sms-table.component.scss"],
})
export class SmsTableComponent implements OnInit {
  @Input() item: SmsModel[];
  @Output() onSmsEdit = new EventEmitter<any>();
  providerData: any = [];
  routeData: any = [];
  edit: string = "";
  delete: string = "";
  @Input() tableListName: string = "Notification-SMS-List";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  constructor(
    private notificationService: NotificationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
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
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  redirectToEdit(row: SmsModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onSmsEdit.emit(row);
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.item.forEach((element: SmsModel) => {
                const provider = this.providerData.find(
                  (x) => x.id === element.provider
                );

                if (provider) {
                  element.providerName = provider.displayName;
                }
                const route = this.routeData.find(
                  (x) => x.id === element.route
                );

                if (route) {
                  element.routeName = route.displayName;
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
      if (
        !current.providerData ||
        current.providerData.length == 0 ||
        !current.routeData ||
        current.routeData.length == 0
      ) {
        Promise.all<any>([
          this.notificationService.fetch_Enum("ProviderList"),
          this.notificationService.fetch_Enum("RouteList"),
        ]).then(function (response) {
          current.providerData = response[0];
          current.routeData = response[1];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
}
