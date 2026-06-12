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
import { WebModel } from "../../../models/notification-model";
import { NotificationService } from "../../../services/notification-service";

@Component({
  selector: "noti-web-table",
  templateUrl: "./web-table.component.html",
  styleUrls: ["./web-table.component.css"],
})
export class WebTableComponent implements OnInit {
  @Input() item: WebModel[];
  @Output() onWebEdit = new EventEmitter<any>();
  edit: string = "";
  delete: string = "";
  @Input() tableListName: string = "Notification-Web-List";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  constructor(
    private notificationService: NotificationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          resolve(this.item);
        })
    );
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
  ];

  redirectToEdit(row: WebModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onWebEdit.emit(row);
  }
}
