import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  OrdermasterModel,
  ResourceTranslationService,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";
import { SharedService } from "../../../services/shared.service";
import { DefaultTemplateModel } from "../../../models/Default-tamplate-model";
import { Subject } from "rxjs";

@Component({
  selector: "cpoe-medicine-order-template",
  templateUrl: "./medicine-order-template.component.html",
  styleUrls: ["./medicine-order-template.component.scss"],
})
export class MedicineOrderTemplateComponent implements OnInit {
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Medicine-Order-Template-list";
  @ViewChild("listTableMedicineOrderTemplate", { static: true })
  public listTableMedicineOrderTemplate: TableComponent;

  selectedNameId: string;
  selectedCodeId: any;
  lableInputModule: string;

  @Input() inputModuleName: string;
  InActiveAndActive: string = "";

  focus$ = new Subject<string>();
  click$ = new Subject<string>();

  modalReference: any;
  openContant: any;
  closeResult: string;
  items: DefaultTemplateModel;
  item: OrdermasterModel;
  appId: any;

  @Input() medDisable;
  @Input() orderDisable;
  moduleName: string;

  constructor(
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    private sharedservice: SharedService,
    private commonmethod: CommonMethod,
    private formValidationService: FormValidationService,
  ) {
    this.sharedService.templateOrderClose.subscribe((vlaue) => {
      this.prepareDefaulttemplates();
    });
  }

  ngOnInit(): void {
    if (!this.items) {
      this.items = new DefaultTemplateModel();
    }
    this.prepareDefaulttemplates();
  }

  private prepareDefaulttemplates() {
    this.listTableMedicineOrderTemplate.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          // this.sharedService.getAllDefaulttemplates(filter, selectedId, 'medication order')
          if (this.medDisable) {
            //this.sharedService.getTemplateData("moduleName eq 'medication order'", "*")
            this.moduleName = "medication order";
            this.sharedService
              .getAllDefaulttemplates(filter, selectedId, this.moduleName)
              .then((response: any) => {
                resolve(response.body);
              })
              .catch((reason) => {
                reject(reason);
              });
          } else if (this.orderDisable) {
            //  this.sharedService.getTemplateData("moduleName eq 'other order'", "*")
            this.moduleName = "other order";
            this.sharedService
              .getAllDefaulttemplates(filter, selectedId, this.moduleName)
              .then((response: any) => {
                resolve(response.body);
              })
              .catch((reason) => {
                reject(reason);
              });
          }
        }),
    );
    this.listTableMedicineOrderTemplate.refresh();
  }

  onFilterSelect(event: any) {
    const selectedColumn = event.selected as CommonDropdownModel;
    if (event.columnName === "displayName") {
      if (selectedColumn) this.selectedNameId = selectedColumn.id;
      else this.selectedNameId = "";
    }
    this.listTableMedicineOrderTemplate.refresh();
  }

  public infodetailColumns: TableColumn[] = [];

  public actionColumns: TableActionColumn[] = [
    {
      icon: "check_circle ",
      title: "Common.Select",
      click: (row: any) => {
        row.displayName = row.moduleName;
        this.sharedService.selectTemplateOrder.next(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if (row.status && row.status == "Active") {
          return true;
        } else {
          return false;
        }
      },
    },
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        if (row.moduleName == "medication order") {
          this.redirectToEdit(row);
          this.items.id = row.id;
          this.inputModuleName = "medication order";
        } else {
          this.redirectToEdit(row);
          this.items.id = row.id;
          this.inputModuleName = "other order";
        }
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "visibility_off ",
      title: "Common.InActive",
      click: (row: any) => {
        this.editInActive(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteTemplate(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  deleteTemplate(row: any) {
    if (row.id) {
      this.sharedservice.remove(row.id).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.DeleteMsg"),
        );
        this.listTableMedicineOrderTemplate.refresh();
      });
    }
  }

  editInActive(row) {
    if (row.statusString == "Active") {
      row.status = "INACTIVE";
    } else if (row.statusString == "Inactive") {
      row.status = "ACTIVE";
    }
    if (row.id) {
      this.sharedservice.updateSaveTemplate(row).then(() => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg"),
        );
        this.listTableMedicineOrderTemplate.refresh();
      });
    }
  }
  onMenuClick(event) {
    if (event.element.statusString == "Active") {
      this.actionColumns[2].title =
        this.translationService.translate("Common.InActive");
    } else {
      this.actionColumns[2].title =
        this.translationService.translate("Common.Active");
    }
  }

  redirectToEdit(row: DefaultTemplateModel) {
    this.items.id = row.id;
    this.Modalpopup();
  }

  onCloseContent() {
    this.modalReference.close();
  }

  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg order-Detail-popup-section",
      "modal-fullscreen appointment-custom",
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {},
    );
  }
}
