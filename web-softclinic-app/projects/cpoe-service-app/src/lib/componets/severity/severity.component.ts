import {
  Component,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
  Input,
} from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { DomSanitizer } from "@angular/platform-browser";
import { Router } from "@angular/router";
import {
  SCTableComponent,
  DataSource,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { SeverityModel } from "../../models/severity-model";
import { SeverityService } from "../../services/severity.service";

@Component({
  selector: "cpoe-severity",
  templateUrl: "./severity.component.html",
  styleUrls: ["./severity.component.scss"],
})
export class SeverityComponent implements OnInit {
  @Input() tableListName: string = "Severity-list";
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("datasrc", { static: true })
  datasrc: ElementRef;
  datasource = new MatTableDataSource<SeverityModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";
  constructor(
    private severityservice: SeverityService,
    private router: Router,
    private sanitizer: DomSanitizer,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit() {
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          const selectedId = this.selectedCodeId
            ? this.selectedCodeId
            : this.selectedNameId;
          this.severityservice
            .getSeveritys(filter, selectedId)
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
      label: "Common.Code",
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
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "Common.Status",
      name: "statusString",
      orderBy: "status",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
  ];

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: "Common.Edit",
      // title: this.edit = this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    // // {
    // //   icon: "delete",
    // //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    // //   click: (row: any) => {
    // //     this.deleteItem(row.id);
    // //   },
    // //   checkActionEnabled: false,
    // //   enabled: (row: any) => {
    // //     return true;
    // //   },
    // // },
  ];

  create() {
    this.router.navigate(["cpoe/severity/create"]);
  }

  redirectToEdit(row: SeverityModel) {
    this.router.navigate(["cpoe/severity/edit", row.id]);
  }

  deleteItem(id: string) {
    this.severityservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }
}
