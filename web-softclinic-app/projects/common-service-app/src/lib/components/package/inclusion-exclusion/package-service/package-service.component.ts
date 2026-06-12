import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  InlineEditableTableComponent,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import {
  packageServices,
  serviceGroups,
} from "../../../../models/package-model";
import { SharedService } from "../../../../services/shared.service";
import { ServicesService } from "../../../../services/services-service";
import { Observable, of, Subject } from "rxjs";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  switchMap,
  tap,
  merge,
} from "rxjs/operators";

@Component({
  selector: "cmn-package-service",
  templateUrl: "./package-service.component.html",
  styleUrls: ["./package-service.component.css"],
})
export class PackageServiceComponent implements OnInit {
  @Input()
  tableListName: string = "Package-Service-list";
  //@ViewChild('ServiceGroupDetail', { static: true }) public ServiceGroupDetail: InlineEditableTableComponent;
  @ViewChild("ServiceGroupList", { static: true })
  private ServiceGroupListComponent: TableComponent;
  @ViewChild("ServiceList", { static: true })
  private ServiceListComponent: TableComponent;
  @ViewChild("grouptableComponent", { static: true })
  public grouptableComponent: InlineEditableTableComponent;

  @Input() item: serviceGroups[];
  @Input() itemServices: packageServices[];

  itemSerGrp: serviceGroups = new serviceGroups();
  itemSerAll: packageServices = new packageServices();

  serviceGroupTabName: string;
  serviceTabName: string;
  ServiceGroupdata: any = [];
  Discountmethod: CommonDropdownModel[] = [];
  discountCheck: boolean = true;
  serviceListData: any;
  submitted: boolean = false;
  IsEditMode: boolean;
  directIndex: number = 0;
  edititemIndex: number = 0;
  serviceGpIds: any = [];
  servicesData: any;
  selectedGroupName: string = "";

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searching = false;

  submittedSer: boolean = false;
  IsEditModeService: boolean = false;
  directIndexSer: number = 0;

  formGroup = new FormGroup({
    pattern: new FormControl(null),
    serviceGroupId: new FormControl("", Validators.required),
    totalLimitAmount: new FormControl(null),
    isLimitAmountFixed: new FormControl(null),
    isLimitAmountCombination: new FormControl(null),
    isDiscountDistribution: new FormControl(null),
    discountChargeType: new FormControl(null),
    discountChargeValue: new FormControl(null),
    combinationServiceGroup: new FormControl(null),
  });

  formGroupService = new FormGroup({
    serviceGroupId: new FormControl(null),
    serviceId: new FormControl(""),
    pattern: new FormControl(null),
    isLimitQuantityFixed: new FormControl(null),
    limitQuantity: new FormControl(null),
    isDiscountDistribution: new FormControl(null),
    discountChargeType: new FormControl(null),
    discountChargeValue: new FormControl(null),
  });

  actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  serviceactionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEditService(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      // title: "PointOfSale.NormalRange",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        this.deleteServiceItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return false;
      },
    },
  ];

  constructor(
    public translationService: ResourceTranslationService,
    private servicesService: ServicesService,
    public common: CommonMethod,
    public sharedService: SharedService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
      this.itemServices = [];
    }
    this.itemSerGrp.pattern = "Include";
    this.itemSerAll.pattern = "Include";
    this.serviceGroupTabName = this.translationService.translate(
      "Service.ServiceGroupName"
    );
    this.serviceTabName = this.translationService.translate("SubMenu.Services");
    this.prepareDataSource();
    this.prepareDataSourceService();
  }

  onTextValueChange(field) {
    this.itemSerGrp[field.text] = field.value;
  }

  radioChange(val) {
    if (val === "Include") {
      this.itemSerGrp.pattern = val;
    } else {
    }
  }

  onserviceGroupIdSelection(event) {
    this.itemSerGrp.serviceGroupId = event;
  }

  ondiscountSel(event) {
    this.itemSerGrp.discountChargeType = event;
  }

  checkboxTick(event, field) {
    if (field === "combination") {
      this.itemSerGrp.isLimitAmountCombination =
        !this.itemSerGrp.isLimitAmountCombination;
    }
    if (field == "amountfixed") {
      this.itemSerGrp.isLimitAmountFixed = !this.itemSerGrp.isLimitAmountFixed;
    }
    if (field == "distribution") {
      this.itemSerGrp.isDiscountDistribution =
        !this.itemSerGrp.isDiscountDistribution;

      if (this.itemSerGrp.isDiscountDistribution) {
        this.discountCheck = false;
      } else {
        this.discountCheck = true;
      }
    }
    if (field == "limitquantity") {
      this.itemSerAll.isLimitQuantityFixed =
        !this.itemSerAll.isLimitQuantityFixed;
    }
    if (field == "distributionservice") {
      this.itemSerAll.isDiscountDistribution =
        !this.itemSerAll.isDiscountDistribution;
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    // const button = event.target || event.srcElement;
    // (button as HTMLElement).setAttribute('disabled', 'true');
    this.formGroup.markAllAsTouched();
    this.addNewGroup();
  }

  addNewGroup() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.itemSerGrp;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.itemSerGrp.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;

      const grpname = this.ServiceGroupdata.find(
        (x) => x.id === this.itemSerGrp.serviceGroupId
      );
      if (grpname) {
        this.itemSerGrp.serviceGroupCode = grpname.code;
      }

      this.item.push(this.itemSerGrp);
    }
    //this.goodsReceiptService.batchInfoDetails.next(this.itemSerGrp);
    this.ServiceGroupListComponent.refresh();
    this.IsEditMode = false;
    this.itemSerGrp = new serviceGroups();
    this.submitted = false;
    this.itemSerGrp.pattern = "Include";

    this.grouptableComponent.dataSource.data = this.item;
  }

  public deleteItem(id: serviceGroups) {
    if (id != null && id != undefined) {
      var indx = this.item.indexOf(id);
      this.item.splice(indx, 1);
    }
    this.ServiceGroupListComponent.refresh();
    this.grouptableComponent.dataSource.data = this.item;
  }

  public deleteServiceItem(id: packageServices) {
    if (id != null && id != undefined) {
      var indx = this.itemServices.indexOf(id);
      this.itemServices.splice(indx, 1);
    }
    this.ServiceListComponent.refresh();
  }

  redirectToEdit(row: serviceGroups) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    this.itemSerGrp = row;
    this.IsEditMode = true;
  }

  public prepareDataSource() {
    this.ServiceGroupListComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData()
            .then(() => {
              this.item.forEach((element) => {
                const grpname = this.ServiceGroupdata.find(
                  (x) => x.id === element.serviceGroupId
                );
                if (grpname) {
                  element.serviceGroupName = grpname.displayName;
                  element.serviceGroupCode = grpname.code;
                }

                const amontdefined = this.Discountmethod.find(
                  (x) => x.id === element.discountChargeType
                );
                if (amontdefined) {
                  element.discountChargeTypeName = amontdefined.displayName;
                }
              });
              resolve(this.item);
            })
            .then(() => {
              if (this.item) {
                this.grouptableComponent.dataSource.data = this.item;
              }
            });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.servicesService.fetchOdata("type eq 'servicegroup'", "*"),
        this.sharedService.getdiscountmethodlist(),
      ]).then(function (response: any) {
        current.ServiceGroupdata = response[0].value;
        current.Discountmethod = response[1];
        resolve();
      });
    });
  }

  /*----------- Service Tab code ------ */
  radioChangeS(val) {
    if (val == "Include") {
      this.itemSerAll.pattern = val;
    }
  }

  onTextValueChangeService(field) {
    this.itemSerAll[field.text] = field.value;
  }

  ondiscountService(event) {
    this.itemSerAll.discountChargeType = event;
  }

  saveService(event) {
    this.formGroupService.markAllAsTouched();
    this.addNewService();
  }

  public prepareDataSourceService() {
    this.ServiceListComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          //console.log(this.itemServices)
          var serviceIds = this.itemServices.map((k) => k.serviceId);
          //console.log(serviceIds)
          this.BindMasterDataSer(serviceIds).then(() => {
            this.itemServices.forEach((element) => {
              const grpname = this.serviceListData.find(
                (x) => x.id === element.serviceId
              );
              if (grpname) {
                element.serviceName = grpname.displayName;
              }

              /*const amontdefined = this.Discountmethod.find(
                  (x) => x.id === element.discountChargeType
                );
                if(amontdefined) {
                  element.discountChargeTypeName = amontdefined.displayName;
                }*/
            });
            resolve(this.itemServices);
          });
        })
    );
  }

  addNewService() {
    this.submittedSer = true;
    if (this.formGroupService.invalid) {
      return;
    }

    if (this.IsEditModeService) {
      this.itemServices[this.edititemIndex] = this.itemSerAll;
      this.itemServices[this.edititemIndex].IsEditModeService = false;
    } else {
      this.itemSerAll.directIndexSer = this.directIndexSer;
      this.directIndexSer = this.directIndexSer + 1;
      this.itemServices.push(this.itemSerAll);
    }
    this.ServiceListComponent.refresh();
    //this.ServiceListComponent.dataSource.data = this.itemServices;
    this.IsEditModeService = false;
    this.itemSerAll = new packageServices();
    this.submittedSer = false;
    this.itemSerAll.pattern = "Include";
  }

  redirectToEditService(row: packageServices) {
    this.itemServices.forEach((s) => (s.IsEditModeService = false));
    this.itemServices.find((x) => x == row).IsEditModeService = true;
    this.edititemIndex = this.itemServices.findIndex((x) => x == row);
    this.itemSerAll = row;
    this.IsEditModeService = true;
  }

  returnselectFunction(event, row) {
    this.serviceGpIds.push(row.serviceGroupId);
  }

  formatter(value: any) {
    if (value.name) return value.name;
    return value;
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === ""
          ? []
          : new Promise((resolve, reject) => {
              this.BindMasterDataServices(term).then(() => {
                resolve(this.servicesData);
                return this.servicesData;
              });
            })
      ),
      catchError(() => {
        //this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  private BindMasterDataSer(serviceIds): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getservicesGroup(
          "id in (" + serviceIds + ")",
          "id,name,displayName"
        ),
      ]).then(function (response) {
        current.serviceListData = response[0].value;
        resolve();
      });
    });
  }

  private BindMasterDataServices(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getservicesGroup(
          "contains(tolower((name)),tolower('" +
            term +
            "')) and type eq 'service' and servicegroupid in (" +
            this.serviceGpIds +
            ")",
          "id,name,displayName"
        ),
      ]).then(function (response) {
        current.servicesData = response[0].value;
        resolve();
      });
    });
  }

  onServiceChange(event) {
    this.itemSerAll.serviceId = event.item.id;
    this.itemSerAll.serviceName = event.item.displayName;
  }
}
