import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { LeavetypeMaster } from "../../../models/LeavetypeMaster";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { LeavetypeMasterService } from "../../../services/leavetype-master.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";

@Component({
  selector: "hr-leavetype-master",
  templateUrl: "./leavetype-master.component.html",
  styleUrls: ["./leavetype-master.component.css"],
})
export class LeavetypeMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Leave-type-Master-list";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  item: LeavetypeMaster;
  modalReference: NgbModalRef;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  constructor(
    private commonmethod: CommonMethod,
    private LeavetypeMasterService: LeavetypeMasterService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new LeavetypeMaster();
    }
    this.prepareDataSource();
  }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.LeavetypeMasterService.getLeavetypemaster(filter, selectedId)
            .then((response: any) => {
              resolve(response);
              SwalLoaderUtility.hideLoader();
            })
            .catch((reason) => {
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }

  public actionColumns: TableActionColumn[] = [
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
  ];

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "leavetype") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new LeavetypeMaster();
    this.Modalpopup();
  }

  redirectToEdit(row: LeavetypeMaster) {
    this.item = new LeavetypeMaster();
    this.item.id = row.id;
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

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.create();
  }
}
