import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { EmailModel } from "../../models/email-model";
import { SmsModel } from "../../models/sms-model";
import {
  TemplateNotifiers,
  TemplateSettingDetails,
  TemplateSettingModel,
} from "../../models/template-setting-model";
import { WebModel } from "../../models/web-model";
import { WhatsappModel } from "../../models/whatsapp-model";
import { TemplateSettingService } from "../../services/template-setting-service";

@Component({
  selector: "noti-template-setting",
  templateUrl: "./template-setting.component.html",
  styleUrls: ["./template-setting.component.scss"],
})
export class TemplateSettingComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Template-Setting-list";

  datasource = new MatTableDataSource<TemplateSettingModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  TemplateData: any = [];
  public tempmodilist: any;
  public tempmodi: string;
  EmailDetails: EmailModel = new EmailModel();
  SmsDetails: SmsModel = new SmsModel();
  WhatsappDetails: WhatsappModel = new WhatsappModel();
  WebDetails: WebModel = new WebModel();
  edit: string = "";

  constructor(
    private templateSettingService: TemplateSettingService,
    private router: Router,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }
  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.templateSettingService
            .gettemplatesettings(filter, selectedId)
            .then((response: any) => {
              // this.BindMasterData()
              //   .then(() => {
              //     response.body.forEach((element: TemplateSettingModel) => {
              //       //binding TemplateData
              //       const TemplateData = this.TemplateData.find(
              //         (x) => x.id === element.templateId
              //       );

              //       if(TemplateData) {
              //         //  element.name = TemplateData.displayName;
              //       }
              //     });

              //   })
              //   .catch((reason) => {
              //     reject(reason);
              //   });
              resolve(response);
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
      Promise.all<any>([this.templateSettingService.fetchOdata("", "")]).then(
        function (response: any) {
          current.TemplateData = response[0].value;
          resolve();
        }
      );
    });
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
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
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];

  create() {
    this.router.navigate(["notification/template-setting/create"]);
  }

  redirectToEdit(row: TemplateSettingModel) {
    this.router.navigate(["notification/template-setting/edit", row.id]);
  }

  deleteItem(id: string) {
    this.templateSettingService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
