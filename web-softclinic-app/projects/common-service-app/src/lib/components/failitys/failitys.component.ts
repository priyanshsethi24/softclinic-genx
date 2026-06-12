import {
  Component,
  OnInit,
  ViewChild,
  TemplateRef,
  Input,
  HostListener,
} from "@angular/core";
import {
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { FacilityModel } from "../../models/facility-model";
import { FacilityService } from "../../services/facility-service";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cmn-failitys",
  templateUrl: "./failitys.component.html",
  styleUrls: ["./failitys.component.scss"],
})
export class FailitysComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<FacilityModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";
  item: FacilityModel;
  modalReference: NgbModalRef;
  isApiInProgress: boolean = false;
  @Input() tableListName: string = "Failitys-list";

  public types: CommonDropdownModel[] = [];
  public locationdata: CommonDropdownModel[] = [];

  constructor(
    private facilityService: FacilityService,
    private router: Router, // private translationService: TranslationService, // private translation: ResourceTranslationService
    public translationService: ResourceTranslationService,
    private commonmethod: CommonMethod
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new FacilityModel();
    }
    this.prepareDataSource();
  }

  @HostListener("document:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === "A") {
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
          this.facilityService
            .getFacilitys(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: FacilityModel) => {
                    const type = this.types.find(
                      (x) => x.id === element.facilityTypeId
                    );

                    if (type) {
                      element.facilityType = type.displayName;
                    }
                    const location = this.locationdata.find(
                      (x) => x.id === element.parentLocationId
                    );

                    if (location) {
                      element.parentLocation = location.displayName;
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
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              this.isApiInProgress = false;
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
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.types ||
        current.types.length == 0 ||
        !current.locationdata ||
        current.locationdata.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.facilityService.fetch_Enum("LocationType"),
          this.facilityService.fetchOdata("", ""),
        ]).then(function (response: any) {
          current.types = response[0];
          current.locationdata = response[1].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Facility.FacilityCode",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Facility.FacilityName",
      name: "displayName",
      orderBy: "displayName",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Facility.FacilityType",
      name: "facilityType",
      orderBy: "facilityType",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Facility.ParentLocation",
      name: "parentLocation",
      orderBy: "parentLocation",
      isFilterAllowed: false,
      isDefaultColumn: false,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "status",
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

  create() {
    // this.router.navigate(["generalmaster/facilities/create"]);
    this.item = new FacilityModel();
    this.Modalpopup();
  }

  redirectToEdit(row: FacilityModel) {
    // this.router.navigate(["generalmaster/facilities/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.facilityService.remove(id).then((response) => {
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
