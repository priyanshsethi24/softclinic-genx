import { ReasonsAddmissionRequestModel } from "./../../models/ReasonsA-ddmission-Request-Model";
import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { ReasonsAddmissionRequestService } from "../../services/Reasons-Addmission-Request-Service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { MatTableDataSource } from "@angular/material/table";
import { SharedService } from "../../services/SharedService";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "ipd-reasons-addmission-request",
  templateUrl: "./reasons-addmission-request.component.html",
  styleUrls: ["./reasons-addmission-request.component.scss"],
})
export class ReasonsAddmissionRequestComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  modalReference: NgbModalRef;
  selectedFacilityId: string = "";
  item: ReasonsAddmissionRequestModel;
  facilityname: CommonDropdownModel[] = [];
  isApiInProgress: boolean = false;
  datasource = new MatTableDataSource<ReasonsAddmissionRequestModel>([]);
  @Input() tableListName: string = "Reasons-Addmission-Request-list";

  constructor(
    private router: Router,
    public reasonsAddmissionRequestService: ReasonsAddmissionRequestService,
    public translationService: ResourceTranslationService,
    private commonmethod: CommonMethod,
    private sharedservice: SharedService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new ReasonsAddmissionRequestModel();
    }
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
          const selectedId = this.selectedFacilityId;
          this.reasonsAddmissionRequestService
            .getReasonsAddmissionRequests(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach(
                    (element: ReasonsAddmissionRequestModel) => {
                      const facilityname = this.facilityname.find(
                        (x) => x.id === element.facilityId
                      );
                      if (facilityname) {
                        element.facilityname = facilityname.displayName;
                      }
                    }
                  );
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
      if (!current.facilityname || current.facilityname.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getfacilitylist("", ""),
        ]).then(function (response: any) {
          current.facilityname = response[0].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  create() {
    //this.router.navigate(["ipdservice/reasonsaddmissionrequest/create"]);
    this.item = new ReasonsAddmissionRequestModel(); ////this.router.navigate(["generalmaster/locations/create"]);
    this.Modalpopup();
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (selectedColumn) this.selectedFacilityId = selectedColumn.id;
    else this.selectedFacilityId = "";
    this.tableComponent.refresh();
  }
  public infodetailColumns: TableColumn[] = [];
  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.View",
      //title: "View",//this.translationService.translate("Common.View"),
      click: (row: any) => {
        // this.redirectToView(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
    {
      icon: "edit",
      title: "Common.Edit",
      //title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Delete",
      // title: this.delete = this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        //this.deleteItem(row.id);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
  ];

  redirectToEdit(row: ReasonsAddmissionRequestModel) {
    ////this.router.navigate(["ipdservice/reasonsaddmissionrequest/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    this.reasonsAddmissionRequestService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
  OnModalContentClose() {
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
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

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === 'A') {
      event.preventDefault();
      this.create();
    }
  }
}
