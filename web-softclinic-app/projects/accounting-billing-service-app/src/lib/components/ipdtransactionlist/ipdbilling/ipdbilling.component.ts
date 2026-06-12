import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonMethod, CsvExportService, Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService, TableColumn, TableComponent } from 'pck-general-components';
import { HttpResponse } from '@angular/common/http';
import { SharedService } from '../../../services/shared.service'
import { DatePipe } from '@angular/common';
//import { OrganisationRatePlanDefinitionModel } from 'accounting-billing-service-app/lib/models/organisation-rateplan-definition-model';
import { OrganisationRatePlanDefinitionModel, OrganisationRatePlanDetails } from '../../../models/organisation-rateplan-definition-model';
import { OPDTransactionFilterModel, OpdtransactionlistDetails } from '../../../models/opdtransactionlist-model';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'acc-ipdbilling',
  templateUrl: './ipdbilling.component.html',
  styleUrls: ['./ipdbilling.component.css']
})
export class IpdbillingComponent implements OnInit {


  // @ViewChild('listTable', { static: true }) public tableComponent1: TableComponent;
  @ViewChild('listTable', { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @Input() opdtransaction: OpdtransactionlistDetails[];
  @Input() opdfilterdata: OPDTransactionFilterModel = new OPDTransactionFilterModel();
  @Output() closeModal = new EventEmitter<OpdtransactionlistDetails[]>();
  @Input() VisitType: string;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Input() FacilityId: string;
  @Input() doctorid: string;
  @Input() ServiceGroupid: string;


  isSaveDisabled: boolean = false;
  selectservicedata = [];
  serviceData: any[];
  customLargeWidth = '650px';
  visittype: any = 'INPATIENT';
  Count: any;
  selectedRowIds: any[] = [];
  pageSize: number = 10;
  filter: Filter = new Filter(1, this.pageSize);
  dataSource: MatTableDataSource<any>;


  constructor(public sharedService: SharedService,
    private datepipe: DatePipe,
    private commonmethod: CommonMethod,
    private spinner: NgxSpinnerService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private csvexportservice: CsvExportService) { }

  ngOnInit(): void {
    this.prepareDataSource();
    console.log("FRom data", this.opdfilterdata);

  }

  // ngAfterViewInit() {
  //   this.tableComponent.dataSource.paginator = this.paginator;
  // }

  ngAfterViewInit() {
    if(this.tableComponent.dataSource) {
    }
  }

  onSelectFilterCheckbox(event, row) {
    console.log("Before toggle, selectedRowIds:", this.selectedRowIds); // Log before toggle

    if (this.selectedRowIds.includes(row.serviceId)) {
      // If selected, remove the serviceId
      this.selectedRowIds = this.selectedRowIds.filter(id => id !== row.serviceId);
    } else {
      // Otherwise, add the serviceId to the array
      this.selectedRowIds.push(row.serviceId);
    }

    this.opdtransaction = this.selectedRowIds;// Log after toggle

  }

  prepareDataSource(): void {
    this.spinner.show('OPDDetailstransaction');

    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        this.ProcessDataMapping().then((response: any) => {
          this.spinner.hide('OPDDetailstransaction');
          resolve(response);
        });
      })
    );
  }



  ProcessDataMapping(): Promise<any> {
    return new Promise((resolve, reject) => {

      const serviceGroupid = this.opdfilterdata.servicegroupid.join(",");
      const filterby = this.opdfilterdata.filterby;
      this.filter.perPage = this.pageSize;
      this.filter.page = this.filter.page;


      this.sharedService
        .servicedata(this.filter, serviceGroupid, filterby)
        .then(async (response) => {
          let result: Array<any> = [];
          let totalCount: number = 0;
          if(response && response.headers && response.body) {
            result = (!response.body) ? [] : response.body;
            var count = response.headers.has('TotalCount');
            if(count) {
              totalCount = +response.headers.get("TotalCount");
            }
          }
          else {
            result = response;
            totalCount = response.length;
          }
          await this.setData(result, totalCount);
          resolve(result);
        })
        .catch((error) => {
          console.error('Error fetching OPD transaction data:', error);
          reject(error);
        });
    });
  }

  private setData(data: any, totalCount: number) {
    this.dataSource = data;
    this.Count = totalCount;
  }


  onClosePopUp() {
    this.closeModal.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.closeModal.emit(this.opdtransaction);
  }



  onPageChange(event) {
    this.filter.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.tableComponent.refresh();

    this.reapplySelectedRows();
  }

  reapplySelectedRows() {
    this.tableComponent.dataSource.data.forEach(row => {
      row.select = this.selectedRowIds.includes(row.serviceId);
      row.disabled = false;
    });

    this.tableComponent.checkForIsChecked.next(undefined);
  }


}
