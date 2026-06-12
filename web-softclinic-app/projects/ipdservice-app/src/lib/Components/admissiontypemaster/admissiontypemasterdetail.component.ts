import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { admissiontypemasterService } from "../../services/admissiontypemasterService";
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
import { admissionmasterModel } from "../../models/admissionmaster-Model";
import { SharedService } from "../../services/SharedService";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "ipd-admissiontypemasterdetail",
  templateUrl: "./admissiontypemasterdetail.component.html",
  styleUrls: ["./admissiontypemasterdetail.component.scss"],
})
export class AdmissiontypemasterdetailComponent implements OnInit {
  @Input() tableListName: string = "Admission-Type-Master-detail-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  isApiInProgress: boolean = false;
  item: admissionmasterModel;
  modalReference: NgbModalRef;
  datasource = new MatTableDataSource<admissionmasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedTypeId: string = "";
  selectedFacilityId: string = "";
  facilityname: CommonDropdownModel[] = [];
  currency: CommonDropdownModel[] = [];
  admissionvisittype: CommonDropdownModel[] = [];
  edit: string = "";
  delete: string = "";
  print: string = "";

  constructor(
    private admissiontypemasterService: admissiontypemasterService,
    public translationService: ResourceTranslationService,
    private ngbModal: NgbModal,
    private formValidationService: FormValidationService,
    private commonmethod: CommonMethod,
    private sharedService: SharedService
  ) {}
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
      // title: this.edit = this.translationService.translate("Common.Edit"),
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
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return false;
      },
    },
  ];
  ngOnInit() {
    if (!this.item) {
      this.item = new admissionmasterModel();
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
          this.admissiontypemasterService
            .getAddmissionMasters(filter, selectedId, this.selectedTypeId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: admissionmasterModel) => {
                    const facilityname = this.facilityname.find(
                      (x) => x.id === element.facilityid
                    );
                    if (facilityname) {
                      element.facilityname = facilityname.displayName;
                    }

                    const admissionVisitType = this.admissionvisittype.find(
                      (x) => x.id === element.admissionVisitType
                    );
                    if (admissionVisitType) {
                      element.admissionVisitType =
                        admissionVisitType.displayName;
                    }

                    const currency = this.currency.find(
                      (x) => x.id === element.currency
                    );
                    if (currency) {
                      element.currency = currency.displayName;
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
      if (!current.facilityname || current.facilityname.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedService.getcurrencylist("", ""),
          this.sharedService.getfacilitylist("", ""),
          this.admissiontypemasterService.fetch_Enum("Admissiontype"),
        ]).then(function (response: any) {
          current.currency = response[0].value;
          current.facilityname = response[1].value;
          current.admissionvisittype = response[2];
          resolve();
        });
      } else {
        resolve();
      }
    });
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (selectedColumn) this.selectedFacilityId = selectedColumn.id;
    else this.selectedFacilityId = "";

    this.tableComponent.refresh();
  }

  create() {
    this.item = new admissionmasterModel();
    this.Modalpopup();
  }

  redirectToEdit(row: admissionmasterModel) {
    this.item.id = row.id;
    this.Modalpopup();
  }

  deleteItem(id: string) {
    /*this.admissiontypemasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });*/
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

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
    }
  }
}
