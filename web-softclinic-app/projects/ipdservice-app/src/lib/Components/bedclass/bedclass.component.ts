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
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { BedclassModel } from "../../models/bedclass-model";
import { BedclassService } from "../../services/bedclass-service";
import { SharedService } from "../../services/SharedService";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "ipd-bedclass",
  templateUrl: "./bedclass.component.html",
  styleUrls: ["./bedclass.component.css"],
})
export class BedclassComponent implements OnInit {
  item: BedclassModel;
  modalReference: NgbModalRef;
  datasource = new MatTableDataSource<BedclassModel>([]);
  @Input() tableListName: string = "Bed-Class-list";
  isApiInProgress: boolean = false;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  BedClassData: CommonDropdownModel[] = [];
  edit: string = "";
  bedclassId: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";

  facilityname: CommonDropdownModel[] = [];

  constructor(
    private bedclassService: BedclassService,
    private router: Router,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new BedclassModel();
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
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.bedclassService
            .getBedclasses(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: BedclassModel) => {
                    const facilityname = this.facilityname.find(
                      (x) => x.id === element.facilityId
                    );
                    if (facilityname) {
                      element.facilityname = facilityname.displayName;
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
          this.sharedService.getfacilitylist("", ""),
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
    this.bedclassId = "";
    this.Modalpopup();
  }

  redirectToEdit(row: BedclassModel) {
    this.bedclassId = row.id;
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
  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === 'A') {
      event.preventDefault();
      this.create();
    }
  }
}
