import { Component, OnInit, ViewChild } from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  CommonDropdownModel,
} from "pck-general-components";
import { Router } from "@angular/router";
import { ServiceTariffModel } from "../../models/service-tariff-model";
import { ServiceTariffService } from "../../services/service-tariff-service";
@Component({
  selector: "cmn-service-tariffs",
  templateUrl: "./service-tariffs.component.html",
  styleUrls: ["./service-tariffs.component.scss"],
})
export class ServiceTariffsComponent {
  // @ViewChild("listTable", { static: true })
  // listTable: SCTableComponent;
  // public dataSource: DataSource<ServiceTariffModel> = new DataSource<
  //   ServiceTariffModel
  // >();
  // baseCurrency: CommonDropdownModel[] = [];
  // tariffFacility: CommonDropdownModel[] = [];
  // showIdColumn: boolean = true;
  // constructor(
  //   private serviceTariffService: ServiceTariffService,
  //   private router: Router // private translationService: TranslationService, // private translation: ResourceTranslationService
  // ) {}
  // ngOnInit() {
  //   this.prepareDataSource();
  // }
  // public prepareDataSource() {
  //   this.dataSource.bind(
  //     (filter) =>
  //       new Promise((resolve, reject) => {
  //         this.serviceTariffService
  //           .getServicetTariffs(filter)
  //           .then((response: any) => {
  //             
  //             this.BindMasterData()
  //               .then(() => {
  //                 response.body.forEach((element: ServiceTariffModel) => {
  //                   //binding tariffFacility
  //                   const tariffFacility = this.tariffFacility.find(
  //                     (x) => x.id === element.tariffFacilityId
  //                   );
  //                   if(tariffFacility) {
  //                     element.tariffFacility = tariffFacility.displayName;
  //                   }
  //                   //binding baseCurrency
  //                   const baseCurrency = this.baseCurrency.find(
  //                     (y) => y.id === element.baseCurrencyId
  //                   );
  //                   if(baseCurrency) {
  //                     element.baseCurrency = baseCurrency.displayName;
  //                   }
  //                 });
  //                 resolve(response);
  //               })
  //               .catch((reason) => {
  //                 reject(reason);
  //               });
  //           });
  //       })
  //   );
  // }
  // private BindMasterData(): Promise<void> {
  //   return new Promise((resolve, reject) => {
  //     let current = this;
  //     if(//       !current.tariffFacility ||
  //       current.tariffFacility.length == 0 ||
  //       !current.baseCurrency ||
  //       current.baseCurrency.length == 0
  //     ) {
  //       Promise.all<CommonDropdownModel[], CommonDropdownModel[]>([
  //         this.serviceTariffService.gettarifffacilitylist(),
  //         this.serviceTariffService.getbasecurrencylist(),
  //       ]).then(function (response) {
  //         current.tariffFacility = response[0];
  //         current.baseCurrency = response[1];
  //         resolve();
  //       });
  //     } else {
  //       resolve();
  //     }
  //   });
  // }
  // public infodetailColumns: TableColumn[] = [
  //   {
  //     label: "ServiceTariff.FacilityName",
  //     name: "tariffFacility",
  //     orderBy: "tariffFacility",
  //     isFilterAllowed: true,
  //     isDefaultColumn: true,
  //     visible: true,
  //   },
  //   {
  //     label: "ServiceTariff.BaseCurrency",
  //     name: "baseCurrency",
  //     orderBy: "baseCurrency",
  //     isFilterAllowed: false,
  //     isDefaultColumn: true,
  //     visible: true,
  //   },
  //   {
  //     label: "ServiceTariff.StandardTariff",
  //     name: "standardTariff",
  //     orderBy: "standardTariff",
  //     isFilterAllowed: false,
  //     isDefaultColumn: true,
  //     visible: true,
  //   },
  //   {
  //     label: "ServiceTariff.DepositAmount",
  //     name: "depositAmount",
  //     orderBy: "depositAmount",
  //     isFilterAllowed: false,
  //     isDefaultColumn: true,
  //     visible: true,
  //   },
  //   {
  //     label: "ServiceTariff.SecurityAmount",
  //     name: "securityAmount",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
  //   {
  //     label: "ServiceTariff.TariffStartDate",
  //     name: "tariffStartDate",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
  //   {
  //     label: "ServiceTariff.TariffEndDate",
  //     name: "tariffEndDate",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
  //   {
  //     label: "ServiceTariff.IsDeffForExtPatient",
  //     name: "isDeffForExtPatient",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
  //   {
  //     label: "ServiceTariff.ExtPatientTariff",
  //     name: "extPatientTariff",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
  //   {
  //     label: "ServiceTariff.IsFinancialTariff",
  //     name: "isFinancialTariff",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
  //   {
  //     label: "ServiceTariff.IsOrgTariff",
  //     name: "isOrgTariff",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
  //   {
  //     label: "ServiceTariff.IsOrgFinTariff",
  //     name: "isOrgFinTariff",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
  //   {
  //     label: "ServiceTariff.IsSurgeonTariff",
  //     name: "isSurgeonTariff",
  //     visible: true,
  //     orderBy: "",
  //     cssClass: "col-md-12 col-sm-12 col-xl-4",
  //     isDetail: true,
  //     isDefaultColumn: false,
  //   },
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
  //   this.router.navigate(["generalmaster/service-tariffs/create"]);
  // }
  // redirectToEdit(row: ServiceTariffModel) {
  //   
  //   this.router.navigate(["generalmaster/service-tariffs/edit", row.id]);
  // }
  // deleteItem(id: string) {
  //   this.serviceTariffService.remove(id).then((response) => {
  //     this.listTable.refresh();
  //   });
  // }
}
