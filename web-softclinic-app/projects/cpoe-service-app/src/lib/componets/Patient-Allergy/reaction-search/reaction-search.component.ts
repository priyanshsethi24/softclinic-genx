import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { Router } from "@angular/router";
import { NgbModal, NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { ReactionmasterModel } from "../../../models/reactionmaster-model";
import { ReactionmasterService } from "../../../services/reactionmaster-service";
import { SharedService } from "../../../services/shared.service";

@Component({
  selector: "cpoe-reaction-search",
  templateUrl: "./reaction-search.component.html",
  styleUrls: ["./reaction-search.component.scss"],
})
export class ReactionSearchComponent implements OnInit {
  @Input() tableListName: string = "Reaction-Search-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  selectedCodeId: string = "";
  modalReference: NgbModalRef;
  terminologylist: CommonDropdownModel[];
  item: ReactionmasterModel = new ReactionmasterModel();

  selectedNameId: string = "";
  codeid: string = "";
  terminologyId: string = "";

  @Output() onReactionSelect = new EventEmitter<any>();
  @Output() onCancle = new EventEmitter<any>();
  constructor(
    private router: Router,
    private sharedservice: SharedService,
    private reactionmasterService: ReactionmasterService,
    public modalService: NgbModal
  ) {}
  ngOnInit() {
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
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
                  resolve(response);
                })
                .catch((reason) => {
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
}
