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
  Filter,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { LeaveReasonMaster } from "../../../models/leave-reason-master";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { LeaveReasonMasterService } from "../../../services/leave-reason-master.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";
import { LeavetypeMasterService } from "../../../services/leavetype-master.service";

@Component({
  selector: "hr-leave-reason-master",
  templateUrl: "./leave-reason-master.component.html",
  styleUrls: ["./leave-reason-master.component.scss"],
})
export class LeaveReasonMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @Input()
  tableListName: string = "";
  selectedCodeId: string = "";
  selectedLeaveTypeId: string = "";
  item: LeaveReasonMaster;
  modalReference: NgbModalRef;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  leaveTypeData: CommonDropdownModel[] = [];
  Filter: Filter = new Filter();
  isApiInProgress: boolean = false;

  constructor(
    private commonmethod: CommonMethod,
    private leaveReasonMasterService: LeaveReasonMasterService,
    private leaveTypeMasterService: LeavetypeMasterService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new LeaveReasonMaster();
    }
    this.bindLeaveType();
    this.prepareDataSource();
  }

  private prepareDataSource() {
    SwalLoaderUtility.showLoader();
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isApiInProgress) {
            reject("API already in progress");
            return;
          }
          this.isApiInProgress = true;
          SwalLoaderUtility.showLoader();
          const selectedId = this.selectedCodeId;
          const leaveTypeId = this.selectedLeaveTypeId;
          this.leaveReasonMasterService
            .getLeaveReasonMaster(filter, selectedId, leaveTypeId)
            .then((response: any) => {
              const transformedData = response.body.map(
                this.transformData.bind(this)
              );

              const updatedResponse = {
                ...response,
                body: transformedData,
              };

              resolve(updatedResponse);
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
            })
            .catch((reason) => {
              this.isApiInProgress = false;
              SwalLoaderUtility.hideLoader();
              reject(reason);
            });
        })
    );
  }

  transformData(data: any) {
    return {
      ...data,
      leaveType: this.getNameById(data.leaveType),
    };
  }

  getNameById(id: string, type?: string): string {
    const dataSource = type ? this[`${type}Data`] : this.leaveTypeData;
    const found = dataSource.find((item) => item.id === id);
    // console.log("Found", found);
    return found ? found.displayName || found.name : "";
  }

  async bindLeaveType(): Promise<void> {
    this.Filter.perPage = 1500;
    const leaveTypePromise = this.leaveTypeMasterService
      .getLeavetypemaster(this.Filter, "")
      .then((response: any) => {
        this.leaveTypeData = response.body.map((x: any) => ({
          id: x.id,
          name: x.leavetype,
          displayName: x.leavetype,
        }));
      });
    await Promise.all([leaveTypePromise]);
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
    if (event.columnName === "leaveType") {
      if (selectedColumn) this.selectedLeaveTypeId = selectedColumn.id;
      else this.selectedLeaveTypeId = "";
    }
    this.tableComponent.refresh();
  }

  create() {
    this.item = new LeaveReasonMaster();
    this.Modalpopup();
  }

  redirectToEdit(row: LeaveReasonMaster) {
    this.item = new LeaveReasonMaster();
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
