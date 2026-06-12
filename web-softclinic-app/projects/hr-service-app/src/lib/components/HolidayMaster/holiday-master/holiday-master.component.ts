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
import { SafeDateFormatter } from "common-service-app";
import { HolidayMaster } from "../../../models/holiday-master";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { HolidayMasterService } from "../../../services/holiday-master-service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { DatePipe } from "@angular/common";

@Component({
  selector: "hr-holiday-master",
  templateUrl: "./holiday-master.component.html",
  styleUrls: ["./holiday-master.component.css"],
})
export class HolidayMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "Holiday-Master-list";
  selectedCodeId: string = "";
  selectedNameId: string = "";
  item: HolidayMaster;
  modalReference: NgbModalRef;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;

  constructor(
    private commonmethod: CommonMethod,
    private HolidayMasterService: HolidayMasterService,
    private datepipe: DatePipe
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new HolidayMaster();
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
          this.HolidayMasterService.getHolidayMaster(filter, selectedId)
            .then((response: any) => {
              const transformedBody = response.body.map((item) => ({
                ...item,
                holidayDate: SafeDateFormatter.format(
                  this.datepipe,
                  item.holidayDate,
                  "dd/MM/yyyy"
                ), // format here
              }));

              const transformedData = {
                ...response,
                body: transformedBody,
              };

              resolve(transformedData);
              SwalLoaderUtility.hideLoader();

              // resolve(response);
              // SwalLoaderUtility.hideLoader();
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
    if (event.columnName === "holidayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new HolidayMaster();
    this.Modalpopup();
  }

  redirectToEdit(row: HolidayMaster) {
    this.item = new HolidayMaster();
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
