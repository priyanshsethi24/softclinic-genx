import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
  Filter,
  CsvExportService,
  TableColumn,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { ServiceModel } from "../../models/service-model";
import { ServicesService } from "../../services/services-service";
import { Router } from "@angular/router";
import { ServiceTypeMasterService } from "../../services/service-type-master-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { SharedService } from "../../services/shared.service";
import { ApplicableVisitTypeMasterService } from "../../services/applicable-visit-type-master-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { FacilityService } from "../../services/facility-service";

@Component({
  selector: "cmn-services",
  templateUrl: "./services.component.html",
  styleUrls: ["./services.component.scss"],
})
export class ServicesComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Services-list";
  @Input() IsModal: boolean;
  @Input() showColumnList: string[] = [];
  private columnVisibilityMap: Map<string, boolean> = new Map();

  datasource = new MatTableDataSource<ServiceModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  serviceGroup: CommonDropdownModel[] = [];
  serviceType: CommonDropdownModel[] = [];
  applicablegender: CommonDropdownModel[] = [];
  applicableVisitType: CommonDropdownModel[] = [];
  facilityData: CommonDropdownModel[] = [];
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: ServiceModel;
  modalReference: NgbModalRef;
  isTenantWiseFilter: boolean = false;
  serviceNameFilterCondition: string = "type eq 'service'";
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  isApiInProgress: boolean = false;

  constructor(
    public translationService: ResourceTranslationService,
    private servicesService: ServicesService,
    private applicableVisitTypeMasterService: ApplicableVisitTypeMasterService,
    private serviceTypeMasterService: ServiceTypeMasterService,
    private sharedservice: SharedService,
    private commonmethod: CommonMethod,
    private facilityService: FacilityService,
    private csvexportservice: CsvExportService,
    private router: Router // private translationService: TranslationService, // private translation: ResourceTranslationService
  ) { }

  ngOnInit() {
    this.setTenantWiseFilterFlag();
    this.loadPackageExclusionFilter();
    if (!this.item) {
      this.item = new ServiceModel();
    }
    this.loadColumnVisibility();
    this.prepareDataSource();
  }

  loadPackageExclusionFilter() {
    this.servicesService
      .fetchOdataservicetypemasters("name eq 'Parameter'", "")
      .then((response: any) => {

        console.log("Srtujb", response);

        const packages: CommonDropdownModel[] = response.value || [];

        if (packages.length > 0) {
          const exclusions = packages
            .map(p => `ServiceTypeId ne ${p.id}`) // ✅ FIXED
            .join(' and ');

          this.serviceNameFilterCondition = `type eq 'service' and ${exclusions}`;

          console.log("Service IDS", this.serviceNameFilterCondition);
        }
      });
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          filter.extraPredicate = "service";
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          // Fetch the services list and the four dropdown masters in parallel.
          // Previously the four-dropdown call was chained AFTER getServices,
          // so first-load latency = getServices + BindMasterData (~7-8s).
          Promise.all<any>([
            this.servicesService.getServices(filter, selectedId),
            this.BindMasterData(),
          ])
            .then(([response]: [any, void]) => {
              response.body.forEach((element: ServiceModel) => {
                //binding serviceGroup
                const serviceGroup = this.serviceGroup.find(
                  (x) => x.id === element.serviceGroupId
                );

                if (serviceGroup) {
                  element.serviceGroup = serviceGroup.displayName;
                }

                //binding serviceType
                const serviceType = this.serviceType.find(
                  (y) => y.id === element.serviceTypeId
                );
                if (serviceType) {
                  element.serviceType = serviceType.displayName;
                }
                if (element.serviceInformation) {
                  var applicableVisitType = this.applicableVisitType.find(
                    (x) =>
                      x.id ===
                      element.serviceInformation.applicableVisitTypeId
                  );
                }
                if (applicableVisitType) {
                  element.applicableVisitType =
                    applicableVisitType.displayName;
                }
                if (element.serviceTariff) {
                  element.standardTariff =
                    element.serviceTariff.standardTariff;
                }
              });
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              resolve(response);
            })
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }

  setTenantWiseFilterFlag() {
    let tenantId = this.commonmethod.getTokenValue("TenantId");
    if (tenantId != "00000000-0000-0000-0000-000000000000") {
      this.sharedservice
        .getBussinessAcctountDetailsByTenantId(tenantId)
        .then((response) => {
          if (
            response &&
            response.defaultServicesFrom != null &&
            response.defaultServicesFrom != ""
          ) {
            this.isTenantWiseFilter =
              response.defaultServicesFrom.toLowerCase().trim() ===
              "tenantwise";
          }
        });
    }
  }

  loadColumnVisibility() {
    const storedPreferences = localStorage.getItem(this.tableListName);
    if (storedPreferences) {
      try {
        const preferences = JSON.parse(storedPreferences);
        if (preferences.customField) {
          const customFieldStr = preferences.customField.replace(/&quot;/g, '"');
          const columns = JSON.parse(customFieldStr);
          columns.forEach((col: any) => {
            this.columnVisibilityMap.set(col.ColumnName, col.isvisible);
          });
        }
      } catch (e) {
        console.error('Error parsing column visibility:', e);
      }
    }
  }

  checkColumnVisibility(columnName: string) {
    if (!this.IsModal) {
      return this.columnVisibilityMap.has(columnName)
        ? this.columnVisibilityMap.get(columnName)
        : true;
    }

    if (this.showColumnList.indexOf(columnName) !== -1) return true;
    else return false;
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "serviceName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      if (
        !current.serviceGroup ||
        current.serviceGroup.length == 0 ||
        !current.applicableVisitType ||
        current.applicableVisitType.length == 0 ||
        !current.serviceType ||
        current.serviceType.length == 0 ||
        !current.facilityData ||
        current.facilityData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.servicesService.fetchOdata("type eq 'servicegroup'", ""),
          this.serviceTypeMasterService.fetchOdata("", ""),
          this.applicableVisitTypeMasterService.fetchOdata("", ""),
          this.facilityService.fetchOdata("", ""),
          // this.sharedservice.fetch_Enum_From_CPOEService("AppointmentGender"),
        ]).then(function (response: any) {
          current.serviceGroup = response[0].value;
          // current.applicablegender = response[2];
          current.serviceType = response[1].value;
          current.applicableVisitType = response[2].value;
          current.facilityData = response[3].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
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
    //   checkActionEnabled: false,
    //   enabled: () => {
    //     return true;
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: () => {
    //     return true;
    //   },
    // },
  ];
  // ngOnInit() { }

  create() {
    //this.router.navigate(["generalmaster/services/create"]);
    this.item = new ServiceModel();
    this.Modalpopup();
  }

  redirectToEdit(row: ServiceModel) {
    //this.router.navigate(["generalmaster/services/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.servicesService.remove(id).then(() => {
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
      () => { },
      (resolve) => { }
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    this.ProcessDataMapping(filter).then((response: any) => {
      this.csvexportservice.exportFileData(
        this.infodetailColumns,
        response.body
      );
    });
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      const selectedId = this.selectedCodeId
        ? this.selectedCodeId
        : this.selectedNameId;
      this.servicesService
        .getServices(filter, selectedId)
        .then((response: any) => {
          this.BindMasterData().then(() => {
            response.body.forEach((element: ServiceModel) => {
              const serviceGroup = this.serviceGroup.find(
                (x) => x.id === element.serviceGroupId
              );

              if (serviceGroup) {
                element.serviceGroup = serviceGroup.displayName;
              }

              const serviceType = this.serviceType.find(
                (y) => y.id === element.serviceTypeId
              );
              if (serviceType) {
                element.serviceType = serviceType.displayName;
              }
              if (element.serviceInformation) {
                var applicableVisitType = this.applicableVisitType.find(
                  (x) =>
                    x.id === element.serviceInformation.applicableVisitTypeId
                );
              }
              if (applicableVisitType) {
                element.applicableVisitType = applicableVisitType.displayName;
              }

              const facility = this.facilityData.find(
                (y) => y.id === element.serviceTariff?.tariffFacilityId
              );
              if (facility) {
                element.facilityName = facility.displayName;
              }

              element.standardTariff = element.serviceTariff?.standardTariff;
            });

            resolve(response);
          });
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "Service.ServiceCode",
      name: "code",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Service.ServiceName",
      name: "serviceName",
      orderBy: "displayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Service.ServiceGroup",
      name: "serviceGroup",
      orderBy: "serviceGroup",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Service.ServiceSynonymName",
      name: "aliasName",
      orderBy: "aliasName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Service.ServiceType",
      name: "serviceType",
      orderBy: "serviceType",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "ServiceTariff.StandardTariff",
      name: "standardTariff",
      orderBy: "standardTariff",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "status",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Facility.FacilityName",
      name: "facilityName",
      orderBy: "facilityName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
  ];
}
