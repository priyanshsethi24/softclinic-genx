import {
  Component,
  OnInit,
  ViewChild,
  TemplateRef,
  Input,
} from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { ServiceModel } from "../../models/service-model";
import { ServicesService } from "../../services/services-service";
import { filter } from "rxjs/operators";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
@Component({
  selector: "cmn-service-group-masters",
  templateUrl: "./service-group-masters.component.html",
  styleUrls: ["./service-group-masters.component.scss"],
})
export class ServiceGroupMastersComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "ServiceGroupMasters-list";
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<ServiceModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: ServiceModel;
  modalReference: NgbModalRef;

  serviceGroup: CommonDropdownModel[] = [];
  constructor(
    private servicesService: ServicesService,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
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
          filter.extraPredicate = "servicegroup";
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.servicesService
            .getServices(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ServiceModel) => {
                    //binding serviceGroup
                    const serviceGroup = this.serviceGroup.find(
                      (x) => x.id === element.serviceGroupId
                    );

                    if (serviceGroup) {
                      element.serviceGroup = serviceGroup.displayName;
                    }
                  });
                  resolve(response);
                })
                .catch((reason) => {
                  reject(reason);
                });
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "displayname") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!current.serviceGroup || current.serviceGroup.length == 0) {
        Promise.all<any>([
          this.servicesService.fetchOdata("type eq 'servicegroup'", ""),
        ]).then(function (response: any) {
          current.serviceGroup = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "Service.ServiceGroupCode",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Service.ServiceGroupName",
      name: "serviceName",
      orderBy: "serviceName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Service.ServiceGroup",
      name: "ServiceGroup",
      orderBy: "ServiceGroup",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Service.ServiceSynonymName",
      name: "serviceSynonymName",
      visible: true,
      orderBy: "",
      cssClass: "col-md-12 col-sm-12 col-xl-4",
      isDetail: true,
      isDefaultColumn: true,
    },
  ];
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
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // },
  ];

  create() {
    //this.router.navigate(["generalmaster/service-group/create"]);
    this.item = new ServiceModel();
    this.Modalpopup();
  }

  redirectToEdit(row: ServiceModel) {
    // this.router.navigate(["generalmaster/service-group/edit", row.id]);
    this.item = new ServiceModel();
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.servicesService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom"
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {}
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }
}
