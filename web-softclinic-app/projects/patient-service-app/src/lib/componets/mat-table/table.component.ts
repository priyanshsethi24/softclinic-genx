import {
  Component,
  Output,
  OnInit,
  EventEmitter,
  ViewChild,
  Input,
  AfterContentInit,
} from "@angular/core";
import { ColumnComponent } from "./column.component";

import { TableActionColumn } from "./table-action-column";

import Swal from "sweetalert2";
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from "@angular/animations";
import { MatPaginator } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { MatTableDataSource } from "@angular/material/table";
import { SharedService } from "../../services/shared.service";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  ResourceTranslationService,
} from "pck-general-components";

@Component({
  selector: "gh-mat-table",
  templateUrl: "./table.component.html",
  styleUrls: ["./table.component.scss"],
  animations: [
    trigger("detailExpand", [
      state("collapsed", style({ height: "0px", minHeight: "0" })),
      state("expanded", style({ height: "*" })),
      transition(
        "expanded <=> collapsed",
        animate("225ms cubic-bezier(0.4, 0.0, 0.2, 1)")
      ),
    ]),
  ],
})
export class TableComponent implements OnInit, AfterContentInit {
  @ViewChild("paginator", { static: false })
  paginator: MatPaginator;

  @ViewChild("settingsMenu") settingsMenu: any;
  @ViewChild("ddlSelectColumns", { static: false }) ddlSelectColumns;
  @Input()
  actionColumnsList: TableActionColumn[] = [];
  @Input()
  public showActionFilter: boolean = true;

  @Input()
  public showSrNoColumn: boolean = false;

  @Input()
  public showActionColumn: boolean = true;

  @Input()
  public showLinkColumn: boolean = false;

  @Input()
  public showFooterRow: boolean = false;

  @Input()
  public noDataFoundString: string = "No Records Found";

  @Input() showPagination: boolean = true;
  @Input() rowHeight: string = "40px";
  @Input() tableMaxHeight: string = "";
  @Input() footerFontColor: string = "#666666";
  @Input() footerBgColor: string = "#FFFFFF";

  @Input()
  public actionalign: string = "center";

  @Input()
  public facilityId: string = "";

  @Input()
  public listName: string;

  @Input()
  public tableListName: string = "";

  dataSource: MatTableDataSource<any> = new MatTableDataSource<any>([]);
  footerRow: any = {};
  expandedElement: any | null;
  pageSize: any;
  userId: string = this.commonmethod.getTokenValue("UserId");
  systemFacilityId: string = "";
  @Output()
  onFilterSelected: EventEmitter<any> = new EventEmitter<any>();

  @Output()
  onItemSelected: EventEmitter<any> = new EventEmitter<any>();

  @Output()
  onMenuClick: EventEmitter<any> = new EventEmitter<any>();

  public _columns: Array<ColumnComponent> = [];
  private allColumnsName: string[] = [];
  public displayedColumns = [];
  public selectedColumnItems: ColumnComponent[] = [];
  private filterData: (filter: Filter) => Promise<any>;
  private refreshFooterRow: () => Promise<any>;
  private fetching = false;
  private settingsLoaded = false;

  public filter: Filter = new Filter(1, 10);
  public totalCount: number = 0;

  constructor(
    public translationService: ResourceTranslationService,
    public sharedService: SharedService,
    public commonmethod: CommonMethod
  ) {}

  private calculateTableHeight(): void {
    const currentPageSize = this.pageSize || 10;
    const rowHeightNum = parseInt(this.rowHeight.replace("px", "")) || 40;
    const headerHeight = 56;
    const paginatorHeight = this.showPagination ? 56 : 0;
    const calculatedHeight =
      currentPageSize * rowHeightNum + headerHeight + paginatorHeight;
    this.tableMaxHeight = `${calculatedHeight}px`;
  }

  ngOnInit() {
    this.actionColumnsList.forEach((element) => {
      if (element.title.indexOf(".") > 0) {
        element.title = this.translationService.translate(element.title);
      }
    });
    if (!this.tableMaxHeight) {
      this.calculateTableHeight();
    }
    if (!this.facilityId) {
      this.sharedService.getSystemSetting(this.userId).then((response) => {
        if (response && response.facilityId) {
          this.systemFacilityId = response.facilityId;
        }
      });
    }
  }

  ngAfterContentInit() {
    this.selectedColumnItems = this._columns.filter(
      (column) => column.visible === true || column.isDefaultColumn === true
    );
    this.setDefaultColumnPositions();
    this.loadColumnSettings().then(() => {
      this.updateDisplayedColumns();
      this.refresh();
    });
  }

  private loadColumnSettings(): Promise<void> {
    if (!this.listName || this.listName === undefined) return Promise.resolve();
    return this.sharedService.getColumnSettings(this.userId, this.listName).then(
      (response) => {
        if (response?.customField) {
          const customFields = JSON.parse(response.customField);
          customFields.forEach((field: any) => {
            const column = this._columns.find(
              (col) => col.dataValue === field.ColumnName
            );
            if (column) {
              column.columnIndex = field.Sequence;
              if (!field.isvisible) {
                const idx = this.selectedColumnItems.indexOf(column);
                if (idx > -1) this.selectedColumnItems.splice(idx, 1);
              }
            }
          });
        }
        this.settingsLoaded = true;
      },
      (error) => {
        console.error("Failed to load column settings", error);
        this.settingsLoaded = true;
      }
    );
  }

  private setDefaultColumnPositions(): void {
    this.selectedColumnItems.forEach((column, index) => {
      if (column.columnIndex === undefined || column.columnIndex === null) {
        column.columnIndex = index + 1;
      }
    });
  }

  public get canExpandDetailRow(): boolean {
    let anyDetailColumnVisible = false;
    this._columns.forEach((column) => {
      if (
        column.isDetailColumn === true &&
        this.isColumnVisible(column.columnTitle)
      ) {
        anyDetailColumnVisible = true;
      }
    });

    return anyDetailColumnVisible;
  }

  public isColumnVisible(columnTitle: string): boolean {
    const col = this.selectedColumnItems.find(
      (x) => x.columnTitle === columnTitle
    );
    if (col) return true;
    return false;
  }

  onPagesizeChange() {
    this.calculateTableHeight();
    this.refresh();
  }

  private updateDisplayedColumns() {
    this.displayedColumns = [];
    if (this.showSrNoColumn) this.displayedColumns.push("indexColumn");
    if (this.selectedColumnItems) {
      const sortedColumns = this.sortColumnsByIndex(this.selectedColumnItems);
      sortedColumns.forEach((column) => {
        if (column.isDetailColumn === false)
          this.displayedColumns.push(column.dataValue);
      });
      if (this.showActionColumn) {
        this.displayedColumns.push("actionColumn");
      }
      if (this.showLinkColumn) {
        this.displayedColumns.push("linkActionColumn");
      }
    }
  }

  onApplyColumn() {
    const indices = this.selectedColumnItems
      .map((c) => c.columnIndex)
      .filter((i) => i !== undefined && i !== null);
    if (new Set(indices).size !== indices.length) {
      alert(
        "Duplicate indices not allowed. Each column must have unique position."
      );
      return;
    }

    const customField = this._columns.map((col) => ({
      ColumnName: col.dataValue,
      Sequence: col.columnIndex,
      isvisible: this.selectedColumnItems.includes(col),
    }));

    const payload = {
      facilityId: this.facilityId || this.systemFacilityId,
      listName: this.listName,
      customField: JSON.stringify(customField),
    };

    this.sharedService.saveColumnSettings(payload).then(
      (response) => {
        Swal.fire("Success", "Column settings saved successfully", "success");
        this.updateDisplayedColumns();
      },
      (error) => {
        Swal.fire("Error", "Failed to save column settings", "error");
      }
    );
  }

  private sortColumnsByIndex(columns: ColumnComponent[]): ColumnComponent[] {
    return columns.sort((a, b) => {
      const indexA = a.columnIndex ?? Number.MAX_VALUE;
      const indexB = b.columnIndex ?? Number.MAX_VALUE;
      return indexA - indexB;
    });
  }

  getRowColor(element: any): string {
    if (element.colorCode != null || element.colorCode != undefined) {
      const color = element.colorCode || "#FFFFFF !important";
      return color + " !important";
    } else if (element.rowColor != null || element.rowColor != undefined) {
      if (element.rowColor === "resultprinted") {
        const color = "#92FFB2 !important";
        return color;
      }
      if (element.rowColor === "resultcertified") {
        const color = "#D4CC45 !important";
        return color;
      }
      if (element.rowColor === "resultentered") {
        const color = "#B4E8FF !important";
        return color;
      }
      if (element.rowColor === "samplereceived") {
        const color = "#FFA2A6 !important";
        return color;
      }
      if (element.rowColor === "samplecollected") {
        const color = "#FFC5E2 !important";
        return color;
      }
    } else {
      const color = "#FFFFFF !important";
      return color;
    }
  }

  trackById(index: number, item: any): any {
    return item.id;
  }

  toggleColumn(column: ColumnComponent, event: any) {
    if (event.checked) {
      if (!this.selectedColumnItems.includes(column)) {
        this.selectedColumnItems.push(column);
      }
    } else {
      const index = this.selectedColumnItems.indexOf(column);
      if (index > -1) {
        this.selectedColumnItems.splice(index, 1);
      }
    }
  }

  onClearColumn() {
    this._columns.forEach((col) => (col.columnIndex = undefined));
    this.selectedColumnItems = this._columns.filter(
      (column) => column.visible === true || column.isDefaultColumn === true
    );
    this.setDefaultColumnPositions();
    this.updateDisplayedColumns();
    this.refresh();
  }

  public sortData(sort: Sort) {
    if (!sort.active) {
      return;
    }
    if (sort.direction === this.filter.direction) {
      if (sort.direction === "asc") sort.direction = "desc";
      else sort.direction = "asc";
    } else if (sort.direction === "") {
      if (this.filter.direction) {
        if (this.filter.direction === "asc") sort.direction = "desc";
        else sort.direction = "asc";
      } else sort.direction = "asc";
    }
    this.filter.orderBy = sort.active;
    this.filter.direction = sort.direction;
    this.refresh();
  }

  public addColumn(column: ColumnComponent, dataValue: string) {
    if (!dataValue) throw new Error("column dataValue is missing");

    if (column.columnIndex === undefined || column.columnIndex === null) {
      column.columnIndex = this._columns.length + 1;
    }
    this._columns.push(column);
    this.allColumnsName.push(dataValue);
  }

  public filterSelected(selected: CommonDropdownModel, columnName: string) {
    if (this.paginator) this.paginator.pageIndex = 0;
    this.filter.page = 1;
    this.totalCount = 0;
    this.onFilterSelected.emit({ selected, columnName });
  }

  public selectItem(event: any) {
    this.onItemSelected.emit(event);
  }

  public onPageChange(event: any) {
    this.filter.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.calculateTableHeight();
    this.refresh();
  }

  public onActionItemClick(item: TableActionColumn, row: any) {
    if (item.title == "Delete") {
      if (
        row.tenantId != undefined &&
        row.tenantId === "00000000-0000-0000-0000-000000000000"
      ) {
        var resultText = this.translationService.translate(
          "Common.MasterRecordUpdate"
        );
        Swal.fire(resultText, "", "error");
        return;
      }
      var title = this.translationService.translate("Swal.deleteTitle");
      var text = this.translationService.translate("Swal.deleteText");
      var confirmButtonText = this.translationService.translate(
        "Swal.deleteconfirmButtonText"
      );
      var resultText = this.translationService.translate(
        "Swal.deleteresultText"
      );
      var resultMsg = this.translationService.translate("Swal.deleteresultMsg");
      var cancelButtonText = this.translationService.translate(
        "Swal.cancelButtonText"
      );
      Swal.fire({
        title: title,
        text: text,
        icon: "warning",
        showCancelButton: true,
        cancelButtonText: cancelButtonText,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: confirmButtonText,
      }).then((result) => {
        if (result.value) {
          item.click(row);
          Swal.fire(resultText, resultMsg, "success");
        }
      });
    } else {
      item.click(row);
    }
  }

  public bind<T>(fetchData: (filter: Filter) => Promise<any>) {
    this.filterData = fetchData;
  }

  public bindFooterRow<T>(fetchData: () => Promise<any>) {
    this.refreshFooterRow = fetchData;
  }

  public refresh(): Promise<Array<any>> {
    this.filter.searchColumns = [];
    this.filter.searchValue = "";
    if (this.settingsLoaded) {
      return this.fetchData();
    }
    return this.loadColumnSettings().then(() => this.fetchData());
  }

  private fetchData<T>(): Promise<Array<T>> {
    const promise = new Promise<any>((resolve, reject) => {
      if (!this.filterData) {
        resolve([] as T[]);
        return;
      }

      if (this.fetching) {
        resolve([] as T[]);
        return;
      }

      if (
        this.pageSize == undefined &&
        this.userId &&
        this.userId != "00000000-0000-0000-0000-000000000000"
      ) {
        this.sharedService
          .getUser(this.userId)
          .then((res) => {
            if (res.pageSize) {
              this.pageSize = res.pageSize;
              this.filter.perPage = this.pageSize;
            }
          })
          .then(() => {
            this.fetching = true;
            this.filter.perPage = this.pageSize;
            this.filterData(this.filter)
              .then((response) => {
                let result: Array<any> = [];
                let totalCount: number = 0;
                if (response && response.headers && response.body) {
                  result = !response.body ? [] : response.body;
                  if (response.headers.has("TotalCount")) {
                    totalCount = +response.headers.get("TotalCount");
                  }
                } else {
                  result = response;
                  totalCount = response.length;
                }
                this.setData(result, totalCount);
                this.fetching = false;
                resolve(result as T[]);
              })
              .catch((e) => {
                console.error("Failed to bind in datasource", e);
                const result: Array<any> = [];
                this.setData(result, 0);
                this.fetching = false;
                resolve(result as T[]);
              });
          });
      } else {
        this.fetching = true;
        this.filter.perPage = this.pageSize;
        this.filterData(this.filter)
          .then((response) => {
            let result: Array<any> = [];
            let totalCount: number = 0;
            if (response && response.headers && response.body) {
              result = !response.body ? [] : response.body;
              if (response.headers.has("TotalCount")) {
                totalCount = +response.headers.get("TotalCount");
              }
            } else {
              result = response;
              totalCount = response.length;
            }
            this.setData(result, totalCount);
            this.fetching = false;
            resolve(result as T[]);
          })
          .catch((e) => {
            console.error("Failed to bind in datasource", e);
            const result: Array<any> = [];
            this.setData(result, 0);
            this.fetching = false;
            resolve(result as T[]);
          });
      }
    });

    return promise;
  }

  private setData(data: Array<any>, totalCount: number) {
    this.dataSource.data = data;
    this.totalCount = totalCount;
    this.SetFooterRow();
  }

  private SetFooterRow() {
    if (this.refreshFooterRow && this.showFooterRow) {
      this.refreshFooterRow()
        .then((response) => {
          this.footerRow = response;
        })
        .catch((e) => {
          console.error("Failed to bind in footer row", e);
        });
    }
  }

  public menuClick(event, element) {
    event.stopPropagation();
    this.onMenuClick.emit({ event, element });
  }
}
