import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { invoiceSelect } from '../../../models/pharmacy-return-model';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { CommonMethod, Filter, InlineEditableTableComponent, TableComponent } from 'pck-general-components';
import { PharmacyreturnService } from '../../../services/pharmacyreturn.service';
import { DatePipe } from '@angular/common';
import { SharedService } from '../../../services/shared.service';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { faOutdent } from '@fortawesome/free-solid-svg-icons';
import { MatPaginator } from '@angular/material/paginator';
import { fil } from 'date-fns/locale';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'pharmacy-pharmacy-return-search-invoice',
  templateUrl: './pharmacy-return-search-invoice.component.html',
  styleUrls: ['./pharmacy-return-search-invoice.component.scss']
})
export class PharmacyReturnSearchInvoiceComponent implements OnInit {
  @ViewChild('listTable', { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @Output() closeModal = new EventEmitter();
  @Input() public patientId;
  @Input() public patientType;
  @Input() public billType;
  @Input() public facilityId;
  additem: invoiceSelect = new invoiceSelect();
  submitted = false;
  invoicedata: any = [];
  invoiceNo: any;
  formGroup = new FormGroup({
    fromDate: new FormControl("", Validators.required),
    toDate: new FormControl("", Validators.required),
    itemName: new FormControl("", Validators.required),
    batchNo: new FormControl("", Validators.required),
    invoiceId: new FormControl("")
  });
  toDate: string;
  fromDate: string;
  userId: any;
  userPrepByData: any = [];
  patientData: any = [];
  modalReference: NgbModalRef;
  selectedItemData: any = [];
  totalCount: number = 0;
  dataSource: MatTableDataSource<any>;
  Count: number;
  pageSize: number = 20;
  filter: Filter = new Filter(1, this.pageSize);

  constructor(public common: CommonMethod,
    public PharmacyreturnService: PharmacyreturnService,
    private datePipe: DatePipe,
    public sharedservice: SharedService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.additem.fromDate = new Date()
    this.additem.toDate = new Date()

    this.submitted = true;
    this.userId = this.common.getTokenValue('UserId');

    this.getItemData();
  }

  ngAfterViewInit() {
    this.paginator.page.subscribe(() => {
      this.filter.page = this.paginator.pageIndex + 1;
      this.filter.perPage = this.paginator.pageSize;
      this.loadData();
    });
  }

  close() {
    this.closeModal.emit(this.selectedItemData);
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'fromDate')
      this.additem.fromDate = datevalue;

    else if (fieldName === 'toDate') {
      this.additem.toDate = datevalue;
    }
    // new Date(this.additem.toDate).toDateString();
    console.log(new Date(this.additem.toDate).toDateString())
  }

  onTextValueChange(field) {
    this.additem[field.text] = field.value;
  }

  private setData(data: any, totalCount: number) {
    this.tableComponent.dataSource.data = data;
    this.Count = totalCount;
  }


  bindcompo() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        this.loadData().then(resolve).catch(reject);
      })
    );
    this.tableComponent.refresh();
  }

  loadData(): Promise<any> {
    return new Promise((resolve, reject) => {
      let dispenseType = '';
      if (this.patientType == 'OPD' && this.billType == 'Cash') {
        dispenseType = 'OPD';
      } else if (this.patientType == 'OPD' && this.billType == 'Credit') {
        dispenseType = 'OPDCR';
      } else if (this.patientType == 'IPD' && this.billType == 'Credit') {
        dispenseType = 'IPDCR';
      } else if (this.patientType == 'IPD' && this.billType == 'Cash') {
        dispenseType = 'IPD';
      } else if (this.patientType == 'WalkIn') {
        dispenseType = 'WalkIn';
      }
      
      this.PharmacyreturnService.getAllRequisitionentry(this.filter, this.facilityId, this.fromDate, this.toDate, this.patientId, this.invoiceNo, dispenseType).then(async (response) => {
        let filteredResponse = response.body;
        if (this.patientType == 'WalkIn') {
          const patientids = filteredResponse.map(item => item.patientId);
          this.patientData = await this.sharedservice.getbyPatientIds(patientids);
        } else {
          const patientids = filteredResponse.map(item => item.patientId);
          this.patientData = await this.sharedservice.getPatientListDist(patientids);
        }

        filteredResponse.forEach(async el => {
          this.userPrepByData = await this.sharedservice.getUserListDistinct(el["createdBy"]);
          el["invoiceDate"] = this.datePipe.transform(el.createdAt, this.common.dateTimepipeFormat);
          el["preparedBy"] = this.userPrepByData ? this.userPrepByData[0].name : null;
          if (this.patientType == 'WalkIn') {
            const foundPatient = this.patientData.find(f => f.id == el.patientId);
            el["patientName"] = foundPatient ? foundPatient.firstName + " " + (foundPatient.middleName ? foundPatient.middleName + " " : "") + (foundPatient.lastName ? foundPatient.lastName : "") : "";
            el["crNo"] = foundPatient ? foundPatient.code : null;
          } else {
            el["patientName"] = this.patientData.find(f => f.id == el.patientId) ? this.patientData.find(f => f.id == el.patientId).displayName : null;
          }
          el["itemName"] = this.additem.itemName;
          this.additem.totalAmount = 0;
          el.inventoryItems.forEach(ele => {
            this.additem.totalAmount = this.additem.totalAmount + (ele.amount - ele.discount);
            el["totalAmount"] = this.additem.totalAmount;
            if (ele.quantity) {
              el['quantity'] = ele.quantity
            }
          })
        })
        
        let result: Array<any> = [];
        let totalCount: number = 0;
        if (response && response.headers && response.body) {
          result = (!response.body) ? [] : response.body;
          var count = response.headers.has('TotalCount');
          if (count) {
            totalCount = +response.headers.get("TotalCount");
          }
        }
        
        this.setData(result, totalCount);
        resolve(filteredResponse);
      }).catch(reject);
    });
  }


  async getItemData() {
    if (!this.additem.invoiceId) {
      this.invoiceNo = ""
    } else {
      this.invoiceNo = this.additem.invoiceId
    }
    this.toDate = new Date(this.additem.toDate).toDateString();
    this.fromDate = new Date(this.additem.fromDate).toDateString();
    // this.itemId = this.additem.itemId;

    await this.bindcompo();
  }

  selectcheck(data, event) {
    if (event.checked) {
      this.tableComponent.dataSource.data.forEach(x => x.id == data.id ? data.isChecked = true : false);
      // this.Modalpopup();
    }
    else {
      this.tableComponent.dataSource.data.forEach(x => x.id == data.id ? data.isChecked = false : true);
    }
  }

  Modalpopup() {
    this.invoicedata = this.tableComponent.dataSource.data.filter(x => x.isChecked == true);
    this.modalReference = this.common.OpenNgbModal(this.modalContent, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  OnModalContentClose(event) {
    this.selectedItemData = event;
    this.modalReference.close();
    this.invoicedata = [];
    // this.close();
  }
}
