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
import { GroupCompanyModel } from "../../../models/group-company-model";
import { GroupCompanyService } from "../../../services/group-company.service";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../../utilities/swal-loader-utility";

@Component({
  selector: "ins-group-company",
  templateUrl: "./group-company.component.html",
  styleUrls: ["./group-company.component.scss"],
})
export class GroupCompanyComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("ModelOpen", { static: true })
  public modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Group-Company-list";
  item: GroupCompanyModel;
  formGroup: FormGroup;
  modalReference: any;
  selectedCodeId: string;
  selectedNameId: string;

  constructor(
    private GroupCompanyService: GroupCompanyService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private router: Router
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
    this.item = new GroupCompanyModel();
    this.prepareDataSource();
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.GroupCompanyService.getGroupCompanies(filter, selectedId).then(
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
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.tableComponent.refresh();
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
        return true;
      },
    },
  ];

  AddGroup() {
    this.item = new GroupCompanyModel();
    this.Modalpopup();
  }

  redirectToEdit(row: GroupCompanyModel) {
    this.item.id = row.id;
    this.item.name = row.name;
    this.item.code = row.code;
    this.Modalpopup();
  }

  deleteItem(row: GroupCompanyModel) {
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
        this.GroupCompanyService.remove(id).then(() => {
          this.tableComponent.refresh();
        });
      }
    });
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

  onClosePopUp() {
    this.modalReference.close();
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
