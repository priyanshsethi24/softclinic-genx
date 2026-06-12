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
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { ReactionmasterModel } from "../../models/reactionmaster-model";
import { ReactionmasterService } from "../../services/reactionmaster-service";
import { SharedService } from "../../services/shared.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";
@Component({
  selector: "cpoe-reactionmaster",
  templateUrl: "./reactionmaster.component.html",
  styleUrls: ["./reactionmaster.component.scss"],
})
export class ReactionmasterComponent implements OnInit {
  isApiInProgress: boolean = false;
  @Input() tableListName: string = "Question-Template-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<ReactionmasterModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  terminologyId: string = "";
  modalReference: NgbModalRef;
  terminologylist: CommonDropdownModel[] = [];
  @Input() showActionColumn: boolean = true;
  @Input() showLinkColumn: boolean = false;
  @Input() showCreateButton: boolean = true;
  @Output() onReactionSelect = new EventEmitter<any>();
  @Output() onReactionCancle = new EventEmitter<any>();
  edit: string = "";
  constructor(
    private reactionmasterService: ReactionmasterService,
    public sharedservice: SharedService,
    private router: Router,
    public translationService: ResourceTranslationService
  ) {}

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
          this.reactionmasterService
            .getAllReactionmaster(filter, selectedId, this.terminologyId)
            .then((response: any) => {
              this.BindMasterData()
                .then(() => {
                  response.body.forEach((element: ReactionmasterModel) => {
                    const termino = this.terminologylist.find(
                      (x) => x.id === element.terminologyId
                    );
                    if (termino) {
                      element.terminologyId = termino.displayName;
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
      if (current.terminologylist || current.terminologylist.length == 0) {
        Promise.all<CommonDropdownModel[]>([
          this.sharedservice.getTerminologyNamespce("", "name,displayName,id"),
        ]).then(function (response: any) {
          current.terminologylist = response[0].value;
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

    if (event.columnName === "terminologyId") {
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
      label: "ReactionMaster.Code",
      name: "Code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "ReactionMaster.Name",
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
      label: "ReactionMaster.TerminologyId",
      name: "TerminologyId",
      orderBy: "TerminologyId",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ReactionMaster.TerminologyCode",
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
      // title: this.edit = this.translationService.translate("Common.Edit"),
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
    //   // title: "Delete",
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
    this.router.navigate(["cpoe/reactionmaster/create"]);
  }

  redirectToEdit(row: ReactionmasterModel) {
    this.router.navigate(["cpoe/reactionmaster/edit", row.id]);
  }

  deleteItem(id: string) {
    this.reactionmasterService.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
  onItemSelect(row: any) {
    this.onReactionSelect.emit(row);
  }

  modalClose(content, action) {
    this.modalReference.close(content);
  }

  CallBackOnCancel(event) {
    this.modalReference.close();
  }

  CallBackOnSubmit(event) {
    this.onReactionSelect.emit(event);
    this.modalReference.close();
  }

  @HostListener("window:keydown", ["$event"])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === "A") {
      event.preventDefault();
      this.create();
    }
  }
}
