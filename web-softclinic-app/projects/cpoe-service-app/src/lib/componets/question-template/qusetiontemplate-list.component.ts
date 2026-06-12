import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { MatTableDataSource } from "@angular/material/table";
import { Router } from "@angular/router";
import {
  CommonDropdownModel,
  TableActionColumn,
  TableColumn,
  TableComponent,
  CommonMethod,
  ResourceTranslationService,
} from "pck-general-components";
import { QuestiontemplateModel } from "../../models/questiontemplate-model";
import { QuestiontemplateformService } from "../../services/questiontemplateform-service";

@Component({
  selector: "cpoe-qusetiontemplate-list",
  templateUrl: "./qusetiontemplate-list.component.html",
  styleUrls: ["./qusetiontemplate-list.component.scss"],
})
export class QusetiontemplateListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  datasource = new MatTableDataSource<QuestiontemplateModel>([]);
  selectedCodeId: string = "";
  selectedNameId: string = "";
  edit: string = "";

  constructor(
    private router: Router,
    private qusetiontemplateservice: QuestiontemplateformService,
    public common: CommonMethod,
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
          this.qusetiontemplateservice
            .getQuestionTempletMasters(filter, selectedId)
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
      label: "Common.Name",
      name: "name",
      orderBy: "name",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "QuestionTemplate.IsDate",
      name: "isDate",
      orderBy: "isdate",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "QuestionTemplate.IsSign",
      name: "isSign",
      orderBy: "issign",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "QuestionTemplate.HeaderDetail",
      name: "headerDetail",
      orderBy: "headerdetail",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "QuestionTemplate.FooterDetail",
      name: "footerDetail",
      orderBy: "footerdetail",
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
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    // {
    //   icon: "delete",
    //   // title: "Delete",
    //   title: this.delete = this.translationService.translate("Common.Delete"),
    //   click: (row: any) => {
    //     this.deleteItem(row.id);
    //   },
    //   checkActionEnabled: true,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
    // {
    //   icon: "print",
    //  // title: "Print",
    //   title: this.print = this.translationService.translate("Common.Print"),
    //   checkActionEnabled: false,
    //   enabled: (row: any) => {
    //     if(row.status == "INACTIVE") {
    //       return false;
    //     }
    //     else {
    //       return true;
    //     }
    //   },
    // },
  ];

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.create();
    }
  }

  create() {
    this.router.navigate(["cpoe/questiontemplate/create"]);
  }

  deleteItem(id: string) {
    this.qusetiontemplateservice.remove(id).then((response) => {
      this.tableComponent.refresh();
    });
  }

  redirectToEdit(row: QuestiontemplateModel) {
    this.router.navigate(["cpoe/questiontemplate/edit", row.id]);
  }
}
