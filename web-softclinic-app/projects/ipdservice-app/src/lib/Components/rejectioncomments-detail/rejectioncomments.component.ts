import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  SCTableComponent,
  DataSource,
  TableColumn,
  TableActionColumn,
  TableComponent,
  CommonDropdownModel,
  CsvExportService,
  Filter,
  ResourceTranslationService,
  CommonMethod,
} from "pck-general-components";
import { RejectioncommentsService } from "../../services/rejectioncomments-service";
import { Router } from "@angular/router";
import { RejectioncommentsModel } from "../../models/rejectioncomments-model";
import { MatTableDataSource } from "@angular/material/table";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { SharedService } from "../../services/SharedService";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "ipd-rejectioncomments",
  templateUrl: "./rejectioncomments.component.html",
  styleUrls: ["./rejectioncomments.component.scss"],
})
export class RejectioncommentsComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Rejectioncomments-list";
  datasource = new MatTableDataSource<RejectioncommentsModel>([]);
  item: RejectioncommentsModel = new RejectioncommentsModel();
  modalReference: NgbModalRef;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  selectedFacilityId: string = "";
  facilityname: CommonDropdownModel[] = [];
  isApiInProgress: boolean = false;
  edit: string = "";
  delete: string = "";
  print: string = "";
  constructor(
    private rejectioncommentsService: RejectioncommentsService,
    private router: Router,
    public translationService: ResourceTranslationService,
    private commonmethod: CommonMethod,
    private sharedservice: SharedService
  ) {}

  ngOnInit() {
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
          this.rejectioncommentsService
            .getRejectionComments(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: RejectioncommentsModel) => {
                    const facilityname = this.facilityname.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facilityname) {
                      element.facilityname = facilityname.displayName;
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

  create() {
    this.item = new RejectioncommentsModel();
    //this.router.navigate(["ipdservice/rejectioncomments/create"]);
    this.Modalpopup();
  }

  redirectToEdit(row: RejectioncommentsModel) {
    //this.router.navigate(["ipdservice/rejectioncomments/edit", row.id]);
    this.item.id = row.id;
    this.Modalpopup();
  }
  deleteItem(id: string) {
    this.rejectioncommentsService.remove(id).then((response) => {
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

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
    }
  }
}
