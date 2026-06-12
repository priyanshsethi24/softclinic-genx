import {
  Component,
  OnInit,
  ViewChild,
  TemplateRef,
  Input,
  HostListener,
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
import { RegistrationtypeModel } from "../../models/registrationtype-model";
import { RegistrationtypeService } from "../../services/registrationtype-service";
import { from } from "rxjs";
import { SharedService } from "../../services/shared.service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "psa-registrationtypes",
  //selector: "cmn-registrationtypes",
  templateUrl: "./registrationtypes.component.html",
  styleUrls: ["./registrationtypes.component.scss"],
})
export class RegistrationtypesComponent implements OnInit {
  // @ViewChild("listTable", { static: true })
  // listTable: SCTableComponent;
  // public dataSource: DataSource<RegistrationtypeModel> = new DataSource<
  // RegistrationtypeModel
  // >();
  // showIdColumn: boolean = true;
  @Input() tableListName: string = "RegistrationType-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<RegistrationtypeModel>([]);
  selectedId: string = "";
  public filterData: (value: string) => Promise<CommonDropdownModel[]>;
  public filterUrl: string;
  facilityType: CommonDropdownModel[] = [];
  regCategoryType: CommonDropdownModel[] = [];
  registrationCategoryData: CommonDropdownModel[] = [];
  selectedFacilityId: string = "";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedAppGenId: string = "";
  edit: string = "";
  //item: RegistrationtypeModel;
  registrationtypeId: string;
  modalReference: NgbModalRef;
  private isApiInProgress: boolean = false;

  constructor(
    private RegistrationtypeService: RegistrationtypeService,
    private sharedService: SharedService,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private router: Router, // private translationService: TranslationService,
    public translationService: ResourceTranslationService
  ) {}

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === 'A') {
      event.preventDefault();
      this.create();
    }
  }

  ngOnInit() {
    // if(!this.item) {
    //     this.item = new RegistrationtypeModel();
    //   }
    this.prepareDataSource();
  }

  private prepareDataSource() {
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
          this.RegistrationtypeService.getRegistrationtypes(
            filter,
            selectedId,
            this.selectedTypeId
          )
            .then((response: any) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
              resolve(response);
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: RegistrationtypeModel) => {
                    const facilityType = this.facilityType.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facilityType) {
                      element.facilityType = facilityType.displayName;
                    }

                    const regCat = this.registrationCategoryData.find(
                      (x) => x.id === element.regCategory
                    );
                    if (regCat) {
                      element.regCategory = regCat.displayName;
                    }
                  });
                  SwalLoaderUtility.hideLoader();
                  this.isApiInProgress = false;
                  resolve(response);
                })
                .catch((reason) => {
                  SwalLoaderUtility.hideLoader();
                  reject(reason);
                });
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }
  private BindMasterData(): Promise<void> {
    // this.registrationtypeService.fetch_Enum("RegistrationCategory").then((response) => {
    //   this.registrationCategoryData = response;
    // });

    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.facilityType ||
        current.facilityType.length == 0 ||
        !current.regCategoryType ||
        current.regCategoryType.length == 0 ||
        !current.registrationCategoryData ||
        current.registrationCategoryData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedService.getregfacilitylist("", ""),
          this.RegistrationtypeService.getregcategorylist(),
          this.RegistrationtypeService.fetch_Enum("RegistrationCategory"),
        ]).then(function (response: any) {
          current.facilityType = response[0].value;
          current.regCategoryType = response[1].value;
          current.registrationCategoryData = response[2];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;

    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }

    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "regCategory") {
      if (selectedColumn) this.selectedTypeId = selectedColumn.id;
      else this.selectedTypeId = "";
    }

    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [
    {
      label: "Facility",
      name: "facilityType",
      orderBy: "facilityType",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Code",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Registration Type",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Registration Category",
      name: "regCategoryType",
      orderBy: "regCategoryType",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    // {
    //   label: "Patient Type",
    //   name: "Patienttype",
    //   orderBy: "Patienttype",
    //   isFilterAllowed: true,
    //   isDefaultColumn: true,
    //   visible: true,
    // },

    {
      label: "Status",
      name: "status",
      orderBy: "status",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
  ];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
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

  create() {
    this.registrationtypeId = "";
    //this.router.navigate(["patient/registration-types/create"]);
    ////this.item = new RegistrationtypeModel();
    this.Modalpopup();
  }

  redirectToEdit(row: RegistrationtypeModel) {
    // this.router.navigate(["patient/registration-types/edit", row.id]);
    this.registrationtypeId = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.RegistrationtypeService.remove(id).then((response) => {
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
