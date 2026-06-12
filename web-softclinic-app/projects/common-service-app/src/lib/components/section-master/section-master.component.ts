import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { SectionMasterModel } from "../../models/section-master-model";
import { SectionMasterService } from "../../services/section-master-service";

@Component({
  selector: "cmn-section-master",
  templateUrl: "./section-master.component.html",
  styleUrls: ["./section-master.component.scss"],
})
export class SectionMasterComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @Input() tableListName: string = "SectionMaster-list";
  datasource = new MatTableDataSource<SectionMasterModel>([]);
  item: SectionMasterModel;
  modalReference: NgbModalRef;
  selectedCodeId: string = "";
  selectedNameId: string = "";
  constructor(
    public translationService: ResourceTranslationService,
    private commonmethod: CommonMethod,
    private sectionMaster: SectionMasterService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = new SectionMasterModel();
    }
    this.prepareDataSource();
  }
  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          filter.extraPredicate = "service";
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.sectionMaster
            .getsectionmasters(filter, selectedId)
            .then((response: any) => {
              resolve(response);
            })
            .catch((reason) => {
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

  redirectToEdit(row: SectionMasterModel) {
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

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  create() {
    this.item = new SectionMasterModel();
    this.Modalpopup();
  }
}
