import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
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
import { AllergenmasterModel } from "../../models/allergenmaster-model";
import { AllergenService } from "../../services/allergen-service";
import { AllegrycategoryServices } from "../../services/allergycategory-service";
import { SharedService } from "../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cpoe-allergenmaster",
  templateUrl: "./allergenmaster.component.html",
  styleUrls: ["./allergenmaster.component.scss"],
})
export class AllergenmasterComponent implements OnInit {
  @Input() tableListName: string = "Allergen-Master-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<AllergenmasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  terminologyId: string = "";
  allergyCategoryId: string = "";
  modalReference: NgbModalRef;
  edit: string = "";
  delete: string = "";
  print: string = "";
  isApiInProgress: boolean = false;
  allergyCategorylist: CommonDropdownModel[];
  terminologylist: CommonDropdownModel[];
  @Input() showActionColumn: boolean = true;
  @Input() showLinkColumn: boolean = false;
  @Input() showCreateButton: boolean = true;
  @Input() activeData: boolean = false;
  @Output() onAllergenSelect = new EventEmitter<any>();
  @Output() onCancle = new EventEmitter<any>();

  constructor(
    private AllergenService: AllergenService,
    public allergycategoryservice: AllegrycategoryServices,
    public sharedservice: SharedService,
    private router: Router,
    public modalService: NgbModal,
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
    }
  }

  ngOnInit() {
    this.prepareDataSource();
  }
  // private prepareDataSource() {
  //   this.tableComponent.bind((filter) =>
  //     new Promise((resolve, reject) => {
  //       const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
  //       this.AllergenService
  //         .getAllergenmasters(filter, selectedId)
  //         .then((response: any) => {
  //           resolve(response);
  //         })
  //         .catch((reason) => {
  //           reject(reason);
  //         });
  //     })
  //   );
  // }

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

          this.AllergenService.getAllergenmasters(
            filter,
            selectedId,
            this.allergyCategoryId,
            this.terminologyId,
            false,
            this.activeData
          ).then((response: any) => {
            this.BindMasterData()
              .then(() => {
                response.body.forEach((element: AllergenmasterModel) => {
                  const termino = this.terminologylist.find(
                    (x) => x.id === element.terminology
                  );
                  if (termino) {
                    element.terminologyName = termino.displayName;
                  }

                  const allergy = this.allergyCategorylist.find(
                    (x) => x.id === element.allergyCategory
                  );
                  if (allergy) {
                    element.allergyCategory = allergy.displayName;
                  } else {
                    element.allergyCategory = "";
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
          });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.allergyCategorylist ||
        current.allergyCategorylist.length == 0 ||
        current.terminologylist ||
        current.terminologylist.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          //  this.AllergenService.fetchOdata("", ""),
          this.sharedservice.getTerminologyNamespce("", "name,displayName,id"),
          this.allergycategoryservice.fetchOdata("", "name,displayName,id"),
        ]).then(function (response: any) {
          current.terminologylist = response[0].value;
          resolve();
          current.allergyCategorylist = response[1].value;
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
    if (event.columnName === "allergyCategory") {
      if (selectedColumn) this.allergyCategoryId = selectedColumn.id;
      else this.allergyCategoryId = "";
    }
    if (event.columnName === "terminologyName") {
      if (selectedColumn) this.terminologyId = selectedColumn.id;
      else this.terminologyId = "";
    }
    if (event.columnName === "terminologyCode") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "AllergenMaster.Code",
      name: "Code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Common.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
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
    {
      label: "AllergenMaster.Allergytype",
      name: "allergyCategory",
      orderBy: "allergyCategory",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AllergenMaster.Terminology",
      name: "terminologyName",
      orderBy: "terminology",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "AllergenMaster.TerminologyCode",
      name: "terminologyCode",
      orderBy: "terminologycode",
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
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "delete",
    //   //  // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];

  create() {
    this.router.navigate(["cpoe/allergenmaster/create"]);
  }

  redirectToEdit(row: AllergenmasterModel) {
    this.router.navigate(["cpoe/allergenmaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.AllergenService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  onItemSelect(row: any) {
    this.onAllergenSelect.emit(row);
  }

  modalClose(content, action) {
    this.modalReference.close(content);
  }

  CallBackOnCancel(event) {
    this.modalReference.close();
  }

  CallBackOnSubmit(event) {
    this.onAllergenSelect.emit(event);
    this.modalReference.close();
  }
}
