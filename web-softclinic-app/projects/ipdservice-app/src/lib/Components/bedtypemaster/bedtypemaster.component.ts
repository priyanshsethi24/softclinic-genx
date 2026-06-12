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
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { BedTypeMasterModel } from "../../models/bedtypemaster-model";
import { FormGroup } from "@angular/forms";
import { BedTypeMasterService } from "../../services/bedtypemaster-service";
import { Router } from "@angular/router";
import Swal from "sweetalert2";
import { SwalLoaderUtility } from "../../utilities/swal-loader-utility";

@Component({
  selector: "ipd-bedtypemaster",
  templateUrl: "./bedtypemaster.component.html",
  styleUrls: ["./bedtypemaster.component.css"],
})
export class BedtypemasterComponent implements OnInit {
  @Input() tableListName: string = "Bed-Type-Master-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("ModelOpen", { static: true })
  public modalContent: TemplateRef<any>;

  item: BedTypeMasterModel;
  formGroup: FormGroup;
  modalReference: any;
  selectedCodeId: string;
  selectedNameId: string;

  constructor(
    private bedTypeMasterService: BedTypeMasterService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.item = new BedTypeMasterModel();
    this.prepareDataSource();
  }

  prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.bedTypeMasterService
            .getBedTypeMasters(filter, selectedId)
            .then((response: any) => {
              if (
                response.body &&
                response.body != null &&
                response.body.length > 0
              ) {
                resolve(response);
              } else {
                resolve([]);
              }
            });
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
    // {
    //   icon: "delete",
    //   title: this.translationService.translate("Common.Remove"),
    //   click: (row: any) => {
    //     this.deleteItem(row);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     return true;
    //   },
    // }
  ];

  AddBedType() {
    this.item = new BedTypeMasterModel();
    this.Modalpopup();
  }

  redirectToEdit(row: BedTypeMasterModel) {
    this.item.id = row.id;
    this.item.name = row.name;
    this.item.code = row.code;
    this.Modalpopup();
  }

  deleteItem(row: BedTypeMasterModel) {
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
        this.bedTypeMasterService.remove(id).then(() => {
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

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key === 'A') {
      event.preventDefault();
      this.AddBedType();
    }
  }
}
