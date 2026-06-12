import {
  Component,
  HostListener,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { ContractClassService } from "../../services/contract-class.service";
import { ContractClass } from "../../models/contract-class-model";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "ins-contract-class",
  templateUrl: "./contract-class.component.html",
  styleUrls: ["./contract-class.component.scss"],
})
export class ContractClassComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("ModelOpen", { static: true })
  public modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Contract-Class-list";
  formGroup: FormGroup;
  item: ContractClass;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  modalReference: any;
  customLargeWidth = "650px";
  customSmallWidth = "150px";
  customMediumWidth = "300px";

  constructor(
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private router: Router,
    private ContractClassService: ContractClassService
  ) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.AddGroup();
    }
  }

  ngOnInit(): void {
    this.item = new ContractClass();
    this.prepareDataSource();
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.ContractClassService.getContractClasses(filter, selectedId).then(
            (response) => {
              resolve(response);
            }
          );
        })
    );
    this.tableComponent.refresh();
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "code") {
      if (selectedColumn) this.selectedCodeId = selectedColumn.id;
      else this.selectedCodeId = "";
    }
    if (event.columnName === "name") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
  }

  redirectToEdit(row: ContractClass) {
    this.item.id = row.id;
    this.item.name = row.name;
    this.item.code = row.code;
    this.Modalpopup();
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: this.translationService.translate("Common.Remove"),
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return row.isInBillingServiceAdded;
      },
    },
  ];

  AddGroup() {
    this.item = new ContractClass();
    this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.common.OpenNgbModal(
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

  deleteItem(row: ContractClass) {
    var confirmText = this.translationService.translate("Common.AreYouSure");
    Swal.fire({
      title: "Warning",
      text: confirmText,
      icon: "question",
      cancelButtonText: "<label>No</label>",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes Delete",
    }).then((result) => {
      if (result.value) {
        var id = row.id;
        this.ContractClassService.remove(id).then((response) => {
          this.tableComponent.refresh();
        });
      }
    });
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  OnModalContentClose() {
    this.modalReference.close("modalsection");
    this.tableComponent.refresh();
  }
}
