import {
  Component,
  HostListener,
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
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { PackageTypeModel } from "../../../models/packagetype-model";
import { BillingService } from "../../../services/billing-service";

@Component({
  selector: "acc-package-type-master",
  templateUrl: "./package-type-master.component.html",
  styleUrls: ["./package-type-master.component.css"],
})
export class PackageTypeMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  modalReference: NgbModalRef;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  packagetypeId: string;
  @Input() tableListName: string = "Package-Type-Master-List";

  constructor(
    public common: CommonMethod,
    private commonmethod: CommonMethod,
    private billingService: BillingService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.billingService
            .getPackageTypeMasters(filter, selectedId)
            .then((response: any) => {
              resolve(response);
            })
            .catch((reason) => {
              reject(reason);
            });
        })
    );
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
    this.tableComponent.refresh();
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "BillingMain.PackageTypeCode",
      name: "code",
      orderBy: "code",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "Common.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: false,
      isDefaultColumn: true,
      visible: true,
    },
  ];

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

  create() {
    this.packagetypeId = "";
    this.Modalpopup();
  }

  redirectToEdit(row: PackageTypeModel) {
    this.packagetypeId = row.id;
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
    // Skip if modal is open (detail component handles its own shortcuts)
    const modalElement = document.querySelector('.modal.show');
    if (modalElement) {
      return;
    }

    // Alt+Shift+A: Add New
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      event.stopPropagation();
      this.create();
      return;
    }

    // Alt+Shift+F: Focus on search box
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

    // Ctrl+S: Refresh/Search
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.tableComponent.refresh();
      return;
    }

    // Alt+Shift+X: Cancel
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    // Escape: Close
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
  }
}
