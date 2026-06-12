import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
  HostListener,
} from "@angular/core";
import { Router } from "@angular/router";
import { LocationModel } from "../../models/location-model";
import { LocationService } from "../../services/location-service";
import {
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
  FormValidationService,
  CommonMethod,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { RejectedResponse } from "pck-api";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cmn-locations",
  templateUrl: "./locations.component.html",
  styleUrls: ["./locations.component.scss"],
})
export class LocationsComponent {
  @Input() tableListName: string = "Locations-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  isApiInProgress: boolean = false;
  item: LocationModel;
  modalReference: NgbModalRef;
  datasource = new MatTableDataSource<LocationModel>([]);
  LocationTypedata: CommonDropdownModel[] = [];
  Parentdata: CommonDropdownModel[] = [];
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  edit: string = "";
  delete: string = "";
  print: string = "";

  public infodetailColumns: TableColumn[] = [
    {
      label: "Location.LocationCode",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Location.LocationType",
      name: "typeId",
      orderBy: "typeId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Location.ParentLocation",
      name: "parentId",
      orderBy: "parentId",
      isFilterAllowed: false,
      isDefaultColumn: true,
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

  constructor(
    private locationService: LocationService,
    public translationService: ResourceTranslationService,
    private ngbModal: NgbModal,
    private formValidationService: FormValidationService,
    private commonmethod: CommonMethod
  ) {}

  ngOnInit() {
    if (!this.item) {
      this.item = new LocationModel();
    }
    this.prepareDataSource();
  }

  @HostListener("document:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && (event.key === "A" || event.key === "a")) {
      event.preventDefault();
      this.create();
    }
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
          this.locationService
            .getLocations(filter, selectedId, this.selectedTypeId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: LocationModel) => {
                    const parentName = this.Parentdata.find(
                      (x) => x.id === element.parentId
                    );
                    if (parentName) {
                      element.parentName = parentName.displayName;
                    }

                    const locationType = this.LocationTypedata.find(
                      (x) => x.id === element.locationTypeId
                    );
                    if (locationType) {
                      element.locationTypeId = locationType.displayName;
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

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;

      Promise.all<CommonDropdownModel[]>([
        this.locationService.fetchOdata("", ""),
        this.locationService.fetch_Enum("LocationType"),
      ]).then(function (response: any) {
        current.Parentdata = response[0].value;
        current.LocationTypedata = response[1];
        resolve();
      });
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
    if (event.columnName === "locationTypeId") {
      if (selectedColumn) this.selectedTypeId = selectedColumn.id;
      else this.selectedTypeId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new LocationModel(); ////this.router.navigate(["generalmaster/locations/create"]);
    this.Modalpopup();
  }

  redirectToEdit(row: LocationModel) {
    ////this.router.navigate(["generalmaster/locations/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.locationService.remove(id).then((response) => {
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
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
  }
}
