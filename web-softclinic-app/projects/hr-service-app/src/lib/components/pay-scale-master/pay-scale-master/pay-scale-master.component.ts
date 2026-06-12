import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { PayScaleMaster } from "../../../models/PayScaleMaster";
import { PayScaleMasterService } from "../../../services/pay-scale-master-service";

@Component({
  selector: "hr-pay-scale-master",
  templateUrl: "./pay-scale-master.component.html",
  styleUrls: ["./pay-scale-master.component.css"],
})
export class PayScaleMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Pay-Scale-Master-list";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  item: PayScaleMaster;
  modalReference: NgbModalRef;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  constructor(
    private payScaleMasterService: PayScaleMasterService,
    public commonmethod: CommonMethod
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new PayScaleMaster();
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
          this.payScaleMasterService
            .getPayScaleMaster(filter, selectedId)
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
    if (event.columnName === "payScaleName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new PayScaleMaster();
    this.Modalpopup();
  }

  redirectToEdit(row: PayScaleMaster) {
    this.item = new PayScaleMaster();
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
}
