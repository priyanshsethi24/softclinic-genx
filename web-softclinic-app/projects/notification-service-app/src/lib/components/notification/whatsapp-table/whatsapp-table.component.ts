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
import { WhatsappModel } from "../../../models/notification-model";
import { NotificationService } from "../../../services/notification-service";

@Component({
  selector: "noti-whatsapp-table",
  templateUrl: "./whatsapp-table.component.html",
  styleUrls: ["./whatsapp-table.component.scss"],
})
export class WhatsappTableComponent implements OnInit {
  @Input() item: WhatsappModel[];

  @Output() onWhatsappEdit = new EventEmitter<any>();
  @Input() tableListName: string = "Notification-Whatsapp-List";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  edit: string = "";
  delete: string = "";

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

  redirectToEdit(row: WhatsappModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.onWhatsappEdit.emit(row);
  }
}
