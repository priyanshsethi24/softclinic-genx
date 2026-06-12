import { Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
} from "pck-general-components";
import { ServicesInformationSettingModel } from "../../models/services-information-setting-model";
import { ServicesInformationSettingService } from "../../services/services-information-setting-service";

@Component({
  selector: "cmn-service-information-settings",
  templateUrl: "./service-information-settings.component.html",
  styleUrls: ["./service-information-settings.component.scss"],
})
export class ServiceInformationSettingsComponent {
  // @ViewChild("listTable", { static: true })
  // listTable: SCTableComponent;
  // public dataSource: DataSource<
  //   ServicesInformationSettingModel
  // > = new DataSource<ServicesInformationSettingModel>();
  // showIdColumn: boolean = true;
  // constructor(
  //   private servicesInformationSettingService: ServicesInformationSettingService,
  //   private router: Router // private translationService: TranslationService, // private translation: ResourceTranslationService
  // ) {}
  // ngOnInit() {
  //   this.prepareDataSource();
  // }
  // private prepareDataSource() {
  //   this.dataSource.bind(
  //     (filter) =>
  //       new Promise((resolve, reject) => {
  //         this.servicesInformationSettingService
  //           .getServiceInformationSettings(filter)
  //           .then((response) => {
  //             resolve(response);
  //           })
  //           .catch((reason) => {
  //             reject(reason);
  //           });
  //       })
  //   );
  // }
  // public infodetailColumns: TableColumn[] = [
  //   {
  //     label: "ServiceInformationSetting.AppointmentRequired",
  //     name: "appointmentRequired",
  //     orderBy: "appointmentRequired",
  //     isFilterAllowed: true,
  //     isDefaultColumn: true,
  //     visible: true,
  //   },
  //   {
  //     label: "ServiceInformationSetting.ConsentRequired",
  //     name: "consentRequired",
  //     orderBy: "consentRequired",
  //     isFilterAllowed: true,
  //     isDefaultColumn: true,
  //     visible: true,
  //   },
  //   {
  //     label: "ServiceInformationSetting.ReorderDuration",
  //     name: "reorderDuration",
  //     orderBy: "reorderDuration",
  //     isFilterAllowed: false,
  //     isDefaultColumn: true,
  //     visible: true,
  //   },
  //   //{ label: "Status", name: "statusString", visible: true, orderBy: "", cssClass: "col-md-12 col-sm-12 col-xl-4", isDetail: true, isDefaultColumn: false }
  // ];
  // public actionColumns: TableActionColumn[] = [
  //   {
  //     icon: "edit",
  //     title: "Edit",
  //     click: (row: any) => {
  //       this.redirectToEdit(row);
  //     },
  //   },
  //   {
  //     icon: "delete",
  //     title: "Delete",
  //     click: (row: any) => {
  //       this.deleteItem(row.id);
  //     },
  //   },
  //   {
  // icon: "print", title: "Print",
  // checkActionEnabled: false,
  // enabled: (row: any) => {
  //       return true;
  //     },
  //   },
  // ];
  // // ngOnInit() { }
  // create() {
  //   this.router.navigate(["generalmaster/service-information-settings/create"]);
  // }
  // redirectToEdit(row: ServicesInformationSettingModel) {
  //   
  //   this.router.navigate(["generalmaster/service-information-settings/edit", row.id]);
  // }
  // deleteItem(id: string) {
  //   this.servicesInformationSettingService.remove(id).then((response) => {
  //     this.listTable.refresh();
  //   });
  // }
}
