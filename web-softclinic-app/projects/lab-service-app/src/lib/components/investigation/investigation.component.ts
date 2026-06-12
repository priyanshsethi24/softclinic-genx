import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  TableComponent,
  CommonDropdownModel,
  TableActionColumn,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { InvestigationModel } from "../../models/investigation-model";
import { MatTableDataSource } from "@angular/material/table";
import { InvestigationService } from "../../services/investigation-service";
import { Router } from "@angular/router";
import { SharedService } from "../../services/shared.service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
import { FormControl, FormGroup } from "@angular/forms";
@Component({
  selector: "lab-investigation",
  templateUrl: "./investigation.component.html",
  styleUrls: ["./investigation.component.scss"],
})
export class InvestigationComponent implements OnInit {
  @Input() tableListName: string = "Investigation-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @ViewChild("parameterModalContent", { static: true })
  parameterModalContent: TemplateRef<any>;
  datasource = new MatTableDataSource<InvestigationModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedStatus: string = "";
  selectedType: string = "";
  specialityData: any = [];
  ServiceTypeData: any = [];
  SectionTypeData: any = [];
  edit: string = "";
  isApiInProgress: boolean = false;
  item: InvestigationModel;
  modalReference: NgbModalRef;
  isTenantWiseFilter: boolean = false;
  formGroup: FormGroup;
  submitted: boolean = false;
  serviceTypeFilterData: CommonDropdownModel[];
  serviceTypeFilter: string = "ALL";
  serviceTypeId: string = "";

  constructor(
    private investigationService: InvestigationService,
    private router: Router,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) {}

  ngOnInit() {
    this.formGroup = new FormGroup({
      Filter: new FormControl(null),
    });
    this.setTenantWiseFilterFlag();
    if (!this.item) {
      this.item = new InvestigationModel();
    }
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          filter.extraPredicate = "service";
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.investigationService
            .geinvestigations(filter, selectedId, this.serviceTypeId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: InvestigationModel) => {
                    //binding specialty
                    const specialty = this.specialityData.find(
                      (x) => x.id === element.specialtyCode
                    );

                    if (specialty) {
                      element.specialtyName = specialty.displayName;
                    }
                    //binding serviceType
                    const serviceType = this.ServiceTypeData.find(
                      (y) => y.id === element.investigationServiceTypeCode
                    );
                    if (serviceType) {
                      element.serviceTypeName = serviceType.displayName;
                    }

                    const sectionType = this.SectionTypeData.find(
                      (y) => y.id === element.sectionMasterId
                    );
                    if (sectionType) {
                      element.sectionMasterName = sectionType.displayName;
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
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }

  setTenantWiseFilterFlag() {
    let tenantId = this.common.getTokenValue("TenantId");
    if (tenantId != "00000000-0000-0000-0000-000000000000") {
      this.sharedService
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

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.specialityData ||
        current.specialityData.length == 0 ||
        !current.ServiceTypeData ||
        current.ServiceTypeData.length == 0 ||
        !current.SectionTypeData ||
        current.SectionTypeData.length == 0 ||
        !current.serviceTypeFilterData ||
        current.serviceTypeFilterData.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedService.getSpecialityList("", ""),
          this.sharedService.getServiceTypeList("", ""),
          this.sharedService.getSectionList(
            "",
            "id,name,displayName,sectionType"
          ),
          this.sharedService.fetch_Enum_Service("ServiceTypeFilter"),
        ]).then(function (response: any) {
          current.specialityData = response[0].value;
          current.ServiceTypeData = response[1].value;
          current.SectionTypeData = response[2].value;
          current.serviceTypeFilterData = response[3];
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
    if (event.columnName === "shortName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    if (event.columnName === "additiveFixativeType") {
      if (selectedColumn)
        this.selectedType = selectedColumn["additiveFixativeType"];
      else this.selectedType = "";
    }
    if (event.columnName === "statusString") {
      if (selectedColumn) this.selectedStatus = selectedColumn.name;
      else this.selectedStatus = "";
    }
    this.tableComponent.refresh();
  }
  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      // title: "Edit",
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

  @HostListener("window:keydown", ["$event"])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "A") {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    //this.router.navigate(["laboratory/investigation/create"]);
    this.item = new InvestigationModel();
    this.Modalpopup();
  }

  createParameter() {
    //this.router.navigate(["laboratory/investigation/create"]);
    this.item = new InvestigationModel();
    this.ParameterModalpopup();
  }

  redirectToEdit(row: InvestigationModel) {
    //this.router.navigate(["laboratory/investigation/edit", row.id]);
    this.item.id = row.id;
    row.serviceTypeName.toLowerCase() == "parameter"
      ? this.ParameterModalpopup()
      : this.Modalpopup();
  }

  deleteItem(id: string) {
    this.investigationService.remove(id).then((response) => {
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

  ParameterModalpopup() {
    this.modalReference = this.common.OpenNgbModal(
      this.parameterModalContent,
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

  search() {
    this.submitted = true;
    this.tableComponent.refresh();
  }

  onServiceTypeFilterChange(event) {
    const serviceTypeMap = {
      parameter: "2c1ece91-d043-4b02-85d0-4ab836199487",
      investigations: "6007ef27-a43a-489a-baaf-92f88e432338",
      profile: "8d067440-f188-4d5a-8601-bb2279ce6357",
      all: "",
    };

    this.serviceTypeId = serviceTypeMap[event?.toLowerCase()] ?? "";
  }
}
