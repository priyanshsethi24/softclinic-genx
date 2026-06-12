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
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { MatTableDataSource } from "@angular/material/table";
import { ActivatedRoute, Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { BedmasterModel, BedstatusModel } from "../../models/bedmaster-model";
import { BedmasterService } from "../../services/bedmaster-service";
import { BedclassService } from "../../services/bedclass-service";
import { SharedService } from "../../services/SharedService";
import { BedTypeMasterService } from "../../services/bedtypemaster-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "ipd-bedmaster",
  templateUrl: "./bedmaster.component.html",
  styleUrls: ["./bedmaster.component.css"],
})
export class BedmasterComponent implements OnInit {
  item: BedmasterModel;
  modalReference: NgbModalRef;
  datasource = new MatTableDataSource<BedmasterModel>([]);
  @Input() tableListName: string = "Bed-Master-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  bedmasterData: CommonDropdownModel[] = [];
  edit: string = "";
  bedmasterId: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  bedclassList: CommonDropdownModel[] = [];
  bedTypeList: any = [];
  bedStatusList: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];
  isApiInProgress: boolean = false;

  constructor(
    private router: Router,
    private bedmasterService: BedmasterService,
    private bedtypemasterService: BedTypeMasterService,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private bedclassService: BedclassService,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    public translationService: ResourceTranslationService
  ) {}

  // ngOnInit(): void {
  //   if(!this.item) {
  //     this.item = new BedmasterModel();
  //   }

  //   this.bedmasterService.fetch_Enum("BedStatus").then((response) => {
  //     this.bedStatusList = response;
  //   });*/

  // }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.bedmasterService.getBedmaster(id).then((response) => {
          this.item = response;
        });
      }
      // else {
      //  // this.item.bedMasterStatusModel = new BedstatusModel();
      // }

      this.prepareDataSource();
    });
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
          this.bedmasterService
            .getBedmasters(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: BedmasterModel) => {
                    const bedclassinfo = this.bedclassList.find(
                      (x) => x.id === element.bedClassId
                    );
                    if (bedclassinfo) {
                      element.bedClassName = bedclassinfo.displayName;
                    }

                    const bedtypeinfo = this.bedTypeList.find(
                      (x) => x.id === element.bedType
                    );
                    if (bedtypeinfo) {
                      element.bedTypeName = bedtypeinfo.displayName;
                    }

                    const bestatusinfo = this.bedStatusList.find(
                      (x) => x.id === element.bedMasterStatusModel.bedStatus
                    );
                    if (bedclassinfo) {
                      element.bedMasterStatusModel.bedStatus =
                        bestatusinfo.displayName;
                      element.bedStatus = bestatusinfo.displayName;
                    }

                    const genderinfo = this.ApplicableGenderData.find(
                      (x) => x.id === element.bedGender
                    );
                    if (genderinfo) {
                      element.bedGender = genderinfo.displayName;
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
        this.bedclassService.fetchOdata("", ""),
        this.bedtypemasterService.getBedTypeMasterRecords(),
        this.bedmasterService.fetch_Enum("BedStatus"),
        this.sharedService.fetch_Enum_From_CPOEService("AppointmentGender"),
      ]).then(function (response: any) {
        current.bedclassList = response[0].value;
        current.bedTypeList = response[1];
        current.bedStatusList = response[2];
        current.ApplicableGenderData = response[3];
        resolve();
      });
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (selectedColumn) this.selectedCodeId = selectedColumn.id;
    else this.selectedCodeId = "";
    this.tableComponent.refresh();
  }
  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => {
        //this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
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
        //this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
  ];

  create() {
    this.bedmasterId = "";
    this.Modalpopup();
  }

  redirectToEdit(row: BedmasterModel) {
    this.bedmasterId = row.id;
    this.Modalpopup();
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

  modalDismiss() {
    this.tableComponent.refresh();
    this.modalReference.close();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === 'A') {
      event.preventDefault();
      this.create();
    }
  }
}
