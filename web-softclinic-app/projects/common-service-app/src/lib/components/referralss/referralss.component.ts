import {
  Component,
  OnInit,
  ViewChild,
  Inject,
  TemplateRef,
  Input,
  HostListener,
} from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  CsvExportService,
  Filter,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { ReferralsService } from "../../services/referrals-service";
import { Router } from "@angular/router";
import { ReferralsModel } from "../../models/referrals-model";
import { CountryService } from "../../services/country-service";
import { DistrictService } from "../../services/district-service";
import { CityService } from "../../services/city-service";
import { StateService } from "../../services/state-service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "cmn-referralss",
  templateUrl: "./referralss.component.html",
  styleUrls: ["./referralss.component.scss"],
})
export class ReferralssComponent {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<ReferralsModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  countryId: string = "";
  stateId: string = "";
  districtId: string = "";
  cityId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  isApiInProgress: boolean = false;
  countrylist: CommonDropdownModel[] = [];
  statelist: CommonDropdownModel[] = [];
  districtlist: CommonDropdownModel[] = [];
  citylist: CommonDropdownModel[] = [];
  @Input() tableListName: string = "Referrals-list";
  modalReference: NgbModalRef;
  item: ReferralsModel;

  constructor(
    private referralsService: ReferralsService,
    private countryService: CountryService,
    private stateService: StateService,
    public common: CommonMethod,
    private cityService: CityService,
    private districtService: DistrictService,
    private csvexportservice: CsvExportService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new ReferralsModel();
    }
    this.prepareDataSource();
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === 'A' || event.key === 'a')) {
      event.preventDefault();
      this.create();
    }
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
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.referralsService
            .getReferralss(
              filter,
              selectedId,
              this.countryId,
              this.stateId,
              this.districtId,
              this.cityId
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ReferralsModel) => {
                    const country = this.countrylist.find(
                      (x) => x.id === element.countryID
                    );

                    if (country) {
                      element.countryName = country.displayName;
                    }

                    const state = this.statelist.find(
                      (x) => x.id === element.stateID
                    );

                    if (state) {
                      element.stateName = state.displayName;
                    }

                    const district = this.districtlist.find(
                      (x) => x.id === element.districtID
                    );

                    if (district) {
                      element.districtName = district.displayName;
                    }
                    const city = this.citylist.find(
                      (x) => x.id === element.cityID
                    );

                    if (city) {
                      element.cityName = city.displayName;
                    }
                  });
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  resolve(response);
                })
                .catch((reason) => {
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  reject(reason);
                });
            });
        })
    );
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "referredName") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "addressLine1") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.countrylist ||
        current.countrylist.length == 0 ||
        !current.statelist ||
        current.statelist.length == 0 ||
        !current.districtlist ||
        current.districtlist.length == 0 ||
        !current.citylist ||
        current.citylist.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.countryService.fetchOdata("", ""),
          this.stateService.fetchOdata("", ""),
          this.districtService.fetchOdata("", ""),
          this.cityService.fetchOdata("", ""),
        ]).then(function (response: any) {
          current.countrylist = response[0].value;
          current.statelist = response[1].value;
          current.districtlist = response[2].value;
          current.citylist = response[3].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Referrals.ReferredName",
      name: "referredName",
      orderBy: "referredName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Common.AddressLine1",
      name: "addressLine1",
      orderBy: "addressLine1",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Referrals.ReferredBy",
      name: "referredBy",
      orderBy: "referredBy",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Referrals.AreaType",
      name: "areaType",
      orderBy: "areaType",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Referrals.Street",
      name: "street",
      orderBy: "street",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Common.Location",
      name: "location",
      orderBy: "location",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Referrals.CityName",
      name: "cityName",
      orderBy: "cityName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Referrals.DistrictName",
      name: "districtName",
      orderBy: "districtName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Referrals.StateName",
      name: "stateName",
      orderBy: "stateName",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Referrals.CountryName",
      name: "countryName",
      orderBy: "countryName",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Referrals.PIN",
      name: "pin",
      orderBy: "pin",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Referrals.HomePhone",
      name: "homePhone",
      orderBy: "homePhone",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Referrals.MobilePhone",
      name: "mobilePhone",
      orderBy: "mobilePhone",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },

    {
      label: "Referrals.EmailAddress",
      name: "emailAddress",
      orderBy: "emailAddress",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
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
  // ngOnInit() { }

  public ExportCSV(event: any) {
    var filter = new Filter();
    filter.page = 1;
    filter.perPage = this.tableComponent.totalCount;
    const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
    this.referralsService
      .getReferralss(filter, selectedId, this.countryId, this.stateId, this.districtId, this.cityId)
      .then((response: any) => {
        this.BindMasterData().then(() => {
          response.body.forEach((element: ReferralsModel) => {
            const country = this.countrylist.find((x) => x.id === element.countryID);
            if (country) element.countryName = country.displayName;
            const state = this.statelist.find((x) => x.id === element.stateID);
            if (state) element.stateName = state.displayName;
            const city = this.citylist.find((x) => x.id === element.cityID);
            if (city) element.cityName = city.displayName;
          });
          this.csvexportservice.exportFileData(this.infodetailColumns, response.body);
        });
      });
  }

  create() {
    //this.router.navigate(["generalmaster/referrals/create"]);
    this.item = new ReferralsModel();
    this.Modalpopup();
  }

  redirectToEdit(row: ReferralsModel) {
    //this.router.navigate(["generalmaster/referrals/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.referralsService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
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
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
  }
}
