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
import { PayScaletypeMaster } from "../../../models/pay-scaletype-master";
import { SharedService } from "../../../services/shared.service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { PayScaletypeMasterService } from "../../../services/pay-scaletype-master.service";

@Component({
  selector: "hr-pay-scaletype-master",
  templateUrl: "./pay-scaletype-master.component.html",
  styleUrls: ["./pay-scaletype-master.component.css"],
})
export class PayScaletypeMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Pay-Scaletype-Master-list";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  item: PayScaletypeMaster;
  modalReference: NgbModalRef;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  constructor(
    private commonmethod: CommonMethod,
    private payScaletypeMasterService: PayScaletypeMasterService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new PayScaletypeMaster();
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
          this.payScaletypeMasterService
            .getPayScaletypemaster(filter, selectedId)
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
    if (event.columnName === "payScaletype") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new PayScaletypeMaster();
    this.Modalpopup();
  }

  redirectToEdit(row: PayScaletypeMaster) {
    this.item = new PayScaletypeMaster();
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
