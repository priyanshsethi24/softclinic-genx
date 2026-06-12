import { Component, ViewChild, Inject } from "@angular/core";
import { CommonDropdownModel, TableComponent, TableActionColumn, ResourceTranslationService } from 'pck-general-components';
import { PublicRestService, EnvironmentService } from 'pck-api';

@Component({
  selector: "test-mat-table",
  templateUrl: "./test-mat-table.component.html",
})
export class TestMatTableComponent {
  @ViewChild('stateTable', { static: true })
  private tableComponent: TableComponent;

  selectedCodeId: string = '';
  selectedNameId: string = '';
  edit: string = "";
  delete: string = "";

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      // title: "Edit",
      title: this.translationService.translate("Common.Edit"),
      click: (row: any) => {
        console.log(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        if(row.status == "INACTIVE") {
          return false;
        }
        else {
          return true;
        }
      },
    },
    {
      icon: "delete",
      // title: "Delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {
        console.log(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        if(row.status == "INACTIVE") {
          return false;
        }
        else {
          return true;
        }
      }
    }
  ];

  constructor(@Inject(PublicRestService) public publicRestService: PublicRestService,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) public translationService: ResourceTranslationService) {
  }

  ngOnInit() {
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        var selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
        let url = this.environmentData.commonServiceUrl + `/test?stateId=` + selectedId + `&` + filter.getQueryString();
        this.publicRestService.getResponse(url)
          .then((response) => {
            resolve(response);
          })
          .catch((reason) => {
            reject(reason);
          });
      })
    );

    this.tableComponent.bindFooterRow(() =>
      new Promise((resolve, reject) => {
        // this.tableComponent.dataSource.data;
        var footerRow: any = {};
        footerRow['id'] = "footer";
        footerRow['code'] = "footer";
        footerRow['name'] = "footer";
        footerRow['displayName'] = "footer";
        footerRow['status'] = "footer";
        resolve(footerRow);
      })
    );
  }


  onStateSelect(event: any) {
    const selected = event.selected as CommonDropdownModel;
    if(event.columnName === 'code') {
      if (selected)
        this.selectedCodeId = selected.id;
      else
        this.selectedCodeId = '';
    }
    if(event.columnName === 'name') {
      if (selected)
        this.selectedNameId = selected.id;
      else
        this.selectedNameId = '';
    }

    this.tableComponent.refresh();
  }
}
