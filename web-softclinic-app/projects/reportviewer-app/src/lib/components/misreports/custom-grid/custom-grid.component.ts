import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Filter } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'rpv-custom-grid',
  templateUrl: './custom-grid.component.html',
  styleUrls: ['./custom-grid.component.css']
})
export class CustomGridComponent implements OnInit {

  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @Output() action = new EventEmitter()
  @Input() columns: any = [];
  @Input() dataset: any = [];
  @Input() item: any;
  @Input() totalCount: number;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  dataSource: MatTableDataSource<any>;
  selection: any = [];
  displayedColumns: string[] = [];
  value: string;

  tableMaxHeight: string = '570px';
  footerFontColor: string = '#666666';
  footerBgColor: string = '#FFFFFF';
  showPagination: boolean = true;
  rowHeight: string = '40px';


  pageSize = 10;
  public filter: Filter = new Filter(1, 10);
  private filterData: (filter: Filter) => Promise<any>;

  constructor(private sharedService: SharedService) { }

  ngOnInit(): void {

    //this.displayedColumns.push("select");
    //console.log(this.columns)
    //console.log(this.dataset);


    // set table columns
    this.displayedColumns = this.displayedColumns.concat(this.columns.map(x => x.fieldName));    // pre-fix static

    // add action column
    //this.displayedColumns.push("action");
    this.dataSource = new MatTableDataSource<any>(this.dataset);

    // set pagination
    this.dataSource.paginator = this.paginator;

  }

  onTableAction(e: any): void {
    this.action.emit(e)
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
  }
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  onPageChange(event) {
    this.filter.page = (event.pageIndex + 1);
    this.pageSize = event.pageSize;
    this.refresh();
  }

  public refresh(): Promise<Array<any>> {
    this.filter.searchColumns = [];
    this.filter.searchValue = "";
    this.item.filters.page = this.filter.page;
    this.BindMasterSearchData(this.item);
    return this.fetchData();
  }

  private BindMasterSearchData(item): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.reportSearch(item)
      ]).then(function (response: any) {
        current.dataset = response[0]['data'];
        current.dataSource = new MatTableDataSource<any>(current.dataset);
        current.filterData = current.dataset;
        resolve();
      });
    });
  }

  public bind<T>(fetchData: (filter: Filter) => Promise<any>) {
    this.filterData = fetchData;
  }

  private fetchData<T>(): Promise<Array<T>> {
    const promise = new Promise<any>((resolve, reject) => {
      if(!this.filterData) {
        reject('No fetchdata function has been set on the datasource');
        return;
      }

      this.filter.perPage = this.pageSize;
      console.log("PageSize Change:" + this.pageSize);
      //console.log(this.filter);
      this.filterData(this.filter).then(response => {
        let result: Array<any> = [];
        let totalCount: number = 0;
        if (response && response.headers && response.body) {
          result = (!response.body) ? [] : response.body;
          var count = response.headers.get('TotalCount');
          if(count) {
            totalCount = +response.headers.get("TotalCount");
          }
        }
        else {
          result = response;
          totalCount = response.length;
        }
        this.setData(result, totalCount);
        resolve(result as T[]);
      }).catch(e => {
        console.error('Failed to bind in datasource', e);
        const result: Array<any> = [];
        this.setData(result, 0);
        resolve(result as T[]);
      });
    });

    return promise;
  }

  private setData(data: any, totalCount: number) {
    this.dataSource = data;
    this.totalCount = totalCount;
  }

}
