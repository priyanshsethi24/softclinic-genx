import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ButtonDropdownModel, CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, InvoicediscountModel, InvoiceMasterDetail, InvoicePayment, MaskDateInputComponent, MatSelectComponent, MatTextboxComponent, PaymentModeComponent, PaymentService, PaymentwithOptionComponent, QrCodeViewerModel, ResourceTranslationService, TableActionColumn, TableComponent } from 'pck-general-components';
import { Observable } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { ItemData, batchData, invoiceSelect } from '../../../models/pharmacy-return-model';
import { Subject } from '@microsoft/signalr';
import { SharedService } from '../../../services/shared.service';
import { PharmacyreturnService } from '../../../services/pharmacyreturn.service'
import moment from 'moment';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'pharmacy-search-invoice',
  templateUrl: './search-invoice.component.html',
  styleUrls: ['./search-invoice.component.css']
})
export class SearchInvoiceComponent implements OnInit {
  @ViewChild('listTable', { static: true }) public tableComponent: TableComponent;
  @ViewChild('bacthDDL', { static: false }) public batchComponent: MatSelectComponent;
  @Input() itemData: ItemData[];
  @Input() public patientId;
  @Input() public patientType;
  @Input() public billType;
  @Output() selectInvoice = new EventEmitter();
  @Output() closeModal = new EventEmitter();
  submitted = false;
  searchList: CommonDropdownModel[] = [];
  additem: invoiceSelect = new invoiceSelect();

  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  searchFailed = false;
  invName: string;
  searching = false;
  batchData: CommonDropdownModel[] = [];
  batchAll: any;
  toDate: any;
  fromDate: any;
  batchNo: any;
  invoiceNo: any;
  itemId: any;
  invoicedata: any;
  itemCode: string

  constructor(public common: CommonMethod,
    public sharedservice: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public pharmacyreturnservice: PharmacyreturnService,
    private datePipe: DatePipe) { }

  formGroup = new FormGroup({
    fromDate: new FormControl("", Validators.required),
    toDate: new FormControl("", Validators.required),
    itemName: new FormControl("", Validators.required),
    batchNo: new FormControl("", Validators.required),
    invoiceId: new FormControl("")
  });

  userId: any;
  userPrepByData: any = [];

  ngOnInit(): void {
    this.userId = this.common.getTokenValue('UserId');
    console.log(this.patientId)
    this.additem.fromDate = new Date()
    this.additem.toDate = new Date()

    this.bindcompo();
    this.submitted = true;
  }

  bindcompo() {
    this.tableComponent.bind((filter) =>
      new Promise((resolve, reject) => {
        if (this.itemId) {
          this.pharmacyreturnservice.getInvoiceList(this.itemId, this.invoiceNo, this.batchNo ? encodeURIComponent(this.batchNo) : this.batchNo, this.toDate, this.fromDate, this.patientId).then((response) => {
            // this.prepareDataSource(response.body)
            // var data = response.body
            let filteredResponse;
            if (this.patientType == 'OPD' && this.billType == 'Cash') {
              filteredResponse = response.body.filter(item => item.dispenseType === 'OPD');
            } else if (this.patientType == 'OPD' && this.billType == 'Credit') {
              filteredResponse = response.body.filter(item => item.dispenseType === 'OPDCR');
            }
            else if (this.patientType == 'IPD' && this.billType == 'Credit') {
              filteredResponse = response.body.filter(item => item.dispenseType === 'IPDCR');
            }

            filteredResponse.forEach(el => {
              if (el.patientId == this.patientId)

                //var datatest = moment.utc((el.createdAt).local().format());
                el["invoiceDate"] = this.datePipe.transform(el.createdAt, this.common.datepipeFormat);
              el["preparedBy"] = this.userPrepByData ? this.userPrepByData[0].name : null;
              el["itemName"] = this.additem.itemName;
              el.inventoryItems.forEach(ele => {
                this.additem.totalAmount = ele.amount;
                el["totalAmount"] = ele.amount;
                if (ele.quantity) {
                  el['quantity'] = ele.quantity
                }
              })

            })
            resolve(filteredResponse);
          });
        } else {
          resolve([]);
        }
      })
    );
  }

  formatter(value: any) {
    /*if (value.id == "ADDNEW")
      return "";*/
    if (value.name) {
      return value.name;
    } else {
      return value;
    }
  }
  onBatchSelect(event) {
    console.log(event)
    // var rs=this.batchData.filter((el:any)=>{el.id==id});
    this.additem.batchNo = event
  }
  onSearchSelection(event) {
    if (this.itemData?.length > 0) {
      if (event['item']['itemId'] && event['item']['itemId'] != null) {
        const itemExists = this.itemData.some(item => item.itemId === event['item']['itemId']);
        if (itemExists) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("PharmacyRequisition.ItemAlreadyAdded")
          );
          return;
        }
      }
    }

    if (event['item']['id']) {
      this.additem.itemId = event['item']['itemId'];
      this.additem.itemName = event['item']['name'];
    } else {
      this.additem.itemId = event.item.inventoryId;
      this.additem.itemName = event.item.name;
    }
    this.pharmacyreturnservice.getItembyId(this.additem.itemId, this.patientId).then((response: any) => {
      if (response) {
        response.body.forEach(element => {
          console.log(element.inventoryItems)

          element.inventoryItems.forEach(el => {
            console.log(el.itemId)
            console.log(el.itemId == this.additem.itemId)
            if (el.itemId == this.additem.itemId) {
              var batch = new CommonDropdownModel();
              batch.id = el.batchNumber;
              batch.name = el.batchNumber;
              batch.displayName = el.batchNumber;
              this.batchData.push(batch);

            }
          })

        });
        this.batchData = this.batchData.filter((value, index, self) =>
          index === self.findIndex((t) => (
            t.id === value.id && t.name === value.name
          ))
        );
        //this.batchData = [];
        // response.forEach(element => {
        //   var batch = new CommonDropdownModel();
        //   batch.id = element.batchItemInfoId;
        //   batch.name = element.batchNumber;
        //   batch.displayName = element.batchNumber;
        //   this.batchData.push(batch);
        // });
        this.batchAll = response;
        this.batchComponent.setDataSource(this.batchData);
      } else {
        this.additem = new invoiceSelect();
        this.batchData = [];
        this.additem.itemName = '';
        this.invName = '';
        this.formValidationService.showFailerToast(
          this.translationService.translate("Pharmacy.NoItems")
        );
      }
    });
  }
  onTextValueChange(field) {
    console.log("ff", field)
    this.additem[field.text] = field.value;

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
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if (this.invoicedata) {
      this.pharmacyreturnservice.invoicedata.next(this.invoicedata);
      this.closeModal.emit("close");
    }
    else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Pharmacy.InvoiceValidation"));
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

  }
  close() {
    this.closeModal.emit("close");
  }


  filtersearch = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        //this.filterData = [];
      }),
      switchMap(term => (term === '' || term.toString().length < 3) ? [] :
        new Promise((resolve, reject) => {
          term = term.toLowerCase();
          this.BindMasterSearchData(term)
            .then(() => {
              resolve(this.searchList['body']);
              console.log(this.searchList)
              return this.searchList;
            });
          // }
        })
      ), catchError(() => {

        return [];
      })
    );

  private BindMasterAllSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedservice.getDrugWithChild(term, false)
      ]).then(function (response: any) {
        current.searchList = response[0];
        resolve();
      });
    });
  }

  private BindMasterSearchData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      console.log(term);
      Promise.all<any>([
        this.sharedservice.getItemNameSearch(term),
        this.sharedservice.getUserListDistinct(this.userId)
      ]).then(function (response: any) {
        current.searchList = response[0];
        current.userPrepByData = response[1]

        resolve();
      });
    });
  }

  getItemData() {
    var dd;
    dd = this.batchData.forEach(el => {
      if (el.id == this.additem.batchNo)
        this.batchNo = el.name
    })
    if (!this.additem.invoiceId) {
      this.invoiceNo = ""
    } else {
      this.invoiceNo = this.additem.invoiceId
    }
    this.toDate = new Date(this.additem.toDate).toDateString();
    this.fromDate = new Date(this.additem.fromDate).toDateString();
    this.itemId = this.additem.itemId;
    this.tableComponent.refresh();
  }

  selectcheck(data) {
    this.invoicedata = data;
  }

}