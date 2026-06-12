import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  TableActionColumn,
  TableComponent,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import {
  EmailProviderModel,
  ProviderModel,
  SmsProviderModel,
} from "../../models/provider-model";
import { ProviderService } from "../../services/provider-service";

@Component({
  selector: "noti-providers",
  templateUrl: "./providers.component.html",
  styleUrls: ["./providers.component.scss"],
})
export class ProvidersComponent implements OnInit {
  @Input() tableListName: string = "Provider-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<ProviderModel>([]);
  item: ProviderModel = new ProviderModel();

  selectedCodeId: string = "";
  selectedNameId: string = "";
  EmailDetails: EmailProviderModel = new EmailProviderModel();
  SmsDetails: SmsProviderModel = new SmsProviderModel();
  typeId: string;
  edit: string = "";
  constructor(
    private providerService: ProviderService,
    public common: CommonMethod,
    private router: Router,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedNameId;
          this.providerService
            .getproviders(filter, selectedId, this.typeId)
            .then((response: any) => {
              response.body.forEach((element: ProviderModel) => {
                //binding TemplateData

                const providersetting = element.setting;
                this.typeId = element.type;
                if (element.type === "email") {
                  this.EmailDetails = JSON.parse(providersetting);
                  element.host = this.EmailDetails.host;
                  element.from = this.EmailDetails.from;
                  element.port = this.EmailDetails.port;
                  element.user = this.EmailDetails.user;
                } else {
                  this.SmsDetails = JSON.parse(providersetting);
                  element.provider = this.SmsDetails.provider;
                  element.userName = this.SmsDetails.userName;
                  element.senderId = this.SmsDetails.senderId;
                  element.apiKey = this.SmsDetails.apiKey;
                  element.url = this.SmsDetails.url;
                  element.route = this.SmsDetails.route;
                }
              });
              resolve(response);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "type") {
      if (selectedColumn) this.typeId = selectedColumn.id;
      else this.typeId = "";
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
      enabled: () => {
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
    this.router.navigate(["notification/provider/create"]);
  }

  redirectToEdit(row: ProviderModel) {
    this.router.navigate(["notification/provider/edit", row.id]);
  }

  deleteItem(id: string) {
    this.providerService.remove(id).then(() => {
      this.tableComponent.refresh();
    });
  }
}
