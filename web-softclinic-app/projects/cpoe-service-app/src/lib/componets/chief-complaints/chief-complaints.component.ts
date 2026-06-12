import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { ChiefComplaintsModel } from "../../models/chief-complaints-model";
import { ReactionmasterModel } from "../../models/reactionmaster-model";
import { ChiefComplaintsService } from "../../services/chief-complaints-service";
import { ReactionmasterService } from "../../services/reactionmaster-service";
import { SharedService } from "../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "cpoe-chief-complaints",
  templateUrl: "./chief-complaints.component.html",
  styleUrls: ["./chief-complaints.component.scss"],
})
export class ChiefComplaintsComponent implements OnInit {
  @Input() tableListName: string = "Chief-Complaints-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<ChiefComplaintsModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  terminology: string = "";
  speciality: string = "";
  terminologylist: CommonDropdownModel[] = [];
  specialitylist: CommonDropdownModel[] = [];
  edit: string = "";
  delete: string = "";
  isApiInProgress: boolean = false;

  constructor(
    private chiefcomplaintservice: ChiefComplaintsService,
    public sharedservice: SharedService,
    private router: Router,
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) {}

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
    }
  }

  ngOnInit() {
    this.prepareDataSource();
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
          this.chiefcomplaintservice
            .getAllChiefcomplaintsmaster(
              filter,
              selectedId,
              this.terminology,
              this.speciality,
              false
            )
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ChiefComplaintsModel) => {
                    const termino = this.terminologylist.find(
                      (x) => x.id === element.terminology
                    );
                    if (termino) {
                      element.terminology = termino.displayName;
                    }

                    const speciality = this.specialitylist.find(
                      (x) => x.id === element.speciality
                    );
                    if (speciality) {
                      element.speciality = speciality.displayName;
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
        current.terminologylist ||
        current.terminologylist.length == 0 ||
        current.specialitylist ||
        current.specialitylist.length == 0
      ) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getTerminologyNamespce("", ""),
          this.sharedservice.getspecialitylist("", ""),
        ]).then(function (response: any) {
          current.terminologylist = response[0].value;
          current.specialitylist = response[1].value;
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

    if (event.columnName === "terminology") {
      if (selectedColumn) this.terminology = selectedColumn.id;
      else this.terminology = "";
    }

    if (event.columnName === "speciality") {
      if (selectedColumn) this.speciality = selectedColumn.id;
      else this.speciality = "";
    }

    if (event.columnName === "terminologyCode") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "Common.Code",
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
      label: "ChiefComplaints.TerminologyId",
      name: "TerminologyId",
      orderBy: "TerminologyId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ChiefComplaints.TerminologyCode",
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
      title: "Common.Edit",
      // title: "Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // // {
    // //   icon: "delete",
    // //   title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    // //   click: (row: any) => {
    // //     this.deleteItem(row.id);
    // //   },
    // //   checkActionEnabled: true,
    // //   enabled: (row: any) => {
    // //     if(row.status == "INACTIVE") {
    // //       return false;
    // //     }
    // //     else {
    // //       return true;
    // //     }
    // //   }
    // // }
  ];
  create() {
    this.router.navigate(["cpoe/chiefcomplaints/create"]);
  }

  redirectToEdit(row: ReactionmasterModel) {
    this.router.navigate(["cpoe/chiefcomplaints/edit", row.id]);
  }

  deleteItem(id: string) {
    this.chiefcomplaintservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
