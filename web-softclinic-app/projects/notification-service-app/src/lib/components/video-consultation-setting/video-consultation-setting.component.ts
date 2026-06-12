import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  videoConsulatationList,
  VideoConsultationSettingModel,
} from "../../models/video-consultation-setting-model";
import { NotificationService } from "../../services/notification-service";
import { VideoConsultationSettingService } from "../../services/video-consultation-setting-service";
@Component({
  selector: "noti-video-consultation-setting",
  templateUrl: "./video-consultation-setting.component.html",
  styleUrls: ["./video-consultation-setting.component.scss"],
})
export class VideoConsultationSettingComponent implements OnInit {
  @Input() item: VideoConsultationSettingModel[];
  @Input() tableListName: string = "Video-Consultation-Setting-list";
  // @Output() onVideoConsultationEdit = new EventEmitter<any>();

  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;

  itemList: videoConsulatationList[] = [];
  edit: string = "";
  delete: string = "";
  VideoConsultationSettingComponent: any;
  selectedCodeId: any;
  selectedNameId: any;

  constructor(
    private videoConsultationSettingService: VideoConsultationSettingService,
    public translationService: ResourceTranslationService,
    private router: Router,
    public common: CommonMethod
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }
  public prepareDataSource() {
    this.itemList = [];
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.videoConsultationSettingService
            .getvideoconsultations(filter, selectedId)
            .then((response: any) => {
              response.body.forEach((element) => {
                var item = JSON.parse(element.customJson);
                item.id = element.id;
                this.itemList.push(item);
              });
              resolve(this.itemList);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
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

  create() {
    this.router.navigate(["notification/video-consultation-setting/create"]);
  }

  redirectToEdit(response: VideoConsultationSettingModel) {
    this.router.navigate([
      "notification/video-consultation-setting/edit",
      response.id,
    ]);
  }
}
