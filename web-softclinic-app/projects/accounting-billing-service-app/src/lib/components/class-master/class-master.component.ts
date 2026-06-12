import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { Router } from "@angular/router";
import { SharedService } from "../../services/shared.service";
import { ClassMasterModel } from "../../models/classmaster-model";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "acc-class-master",
  templateUrl: "./class-master.component.html",
  styleUrls: ["./class-master.component.scss"],
})
export class ClassMasterComponent implements OnInit {
  item: ClassMasterModel;
  modalReference: NgbModalRef;
  datasource = new MatTableDataSource<ClassMasterModel>([]);
  isApiInProgress: boolean = false;
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  BedClassData: CommonDropdownModel[] = [];
  edit: string = "";
  bedclassId: string;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  @Input()
  tableListName: string = "Class-Master-list";
  facilityname: CommonDropdownModel[] = [];
  constructor(
    private router: Router,
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new ClassMasterModel();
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
          this.sharedService
            .getBedclasses(filter, selectedId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ClassMasterModel) => {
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

  redirectToEdit(row: ClassMasterModel) {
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
    const modalElement = document.querySelector('.modal.show');
    if (modalElement) {
      return;
    }

    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
      return;
    }

    if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      event.stopPropagation();
      const searchInput = document.querySelector('input[placeholder*="Search"], input[placeholder*="search"], input.form-control, input[type="search"]') as HTMLInputElement;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
      return;
    }

    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.tableComponent.refresh();
      return;
    }

    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
  }
}
