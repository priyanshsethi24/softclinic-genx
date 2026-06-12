import { Component, Input, OnChanges, OnInit, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { RejectedResponse } from 'pck-api';
import { CommonMethod, FormValidationService, ResourceTranslationService, TableComponent } from 'pck-general-components';
import { MISReportModel } from '../../../models/report-model';
import { MISReportService } from '../../../services/misreport.service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'rpv-mis-results',
  templateUrl: './mis-results.component.html',
  styleUrls: ['./mis-results.component.css']
})
export class MisResultsComponent implements OnInit {

  @ViewChild('saveReportPopup', { static: true }) saveReportPopup: TemplateRef<any>;
  @ViewChild('listTable', { static: true }) public tableComponent: TableComponent;
  @ViewChild('paginator', { static: false }) paginator: MatPaginator;

  item: MISReportModel = new MISReportModel();
  patientModule: boolean = false;
  admissionModule: boolean = false;
  billingModule: boolean = false;
  dischargeModule: boolean = false;
  norecords: boolean = true;
  modalReference: NgbModalRef;
  closeResult: string;
  fieldType: boolean = false;
  totalcount: number = 0;



  formGroup = new FormGroup({
    moduleId: new FormControl("", Validators.required),
    reportName: new FormControl("", Validators.required)
  });



  dataSource: MatTableDataSource<any> = new MatTableDataSource<any>([]);

  footerRow: any = {};
  expandedElement: any | null;
  pageSize = 10;
  public showFooterRow: boolean = false;
  public displayedColumns = [];

  /*columns = [

    { columnDef: 'name', header: 'Name' },
    { columnDef: 'date', header: 'Date' },
    { columnDef: 'company', header: 'Company' },
    { columnDef: 'country', header: 'Country' },
    { columnDef: 'city', header: 'City' },
    { columnDef: 'phone', header: 'Phone' },
  ]*/

  columns: any = [];
  data: any = [];


  constructor(public common: CommonMethod,
    public modalService: NgbModal,
    private _router: Router,
    public mISReportService: MISReportService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService) { }

  ngOnInit(): void {

  }

  getResults(alldata) {
    var Tenantid = this.common.getTokenValue("TenantId");
    this.item = alldata;
    this.item.tenantId = Tenantid;
    this.norecords = false;
    /*if(data.moduleId == 'PATIENT') {
      this.patientModule = true;
      this.norecords = false;
    } else if(data.moduleId == 'ADMISSION') {
      this.admissionModule = true;
      this.norecords = false;
    } else if(data.moduleId == 'DISCHARGE') {
      this.dischargeModule = true;
      this.norecords = false;
    } else if(data.moduleId == 'BILLING') {
      this.billingModule = true;
      this.norecords = false;
    } else {
      this.norecords = true;
    }
    console.log(data)*/

    /*this.sharedService.reportSearch(this.item).then((response: any) => {
      console.log(response)
      this.data = response;
    });*/
    this.sharedService.reportSearch(this.item).then((response: any) => {
      this.data = response['data'];
      this.columns = this.item.fields;
      this.totalcount = response['totalCount'];
    });
    /*this.BindMasterSearchData(this.item).then(() => {
      this.columns = this.item.fields;
    });*/
    console.log(this.columns)


    /*this.data = [
      {
        "name": "Molly Pope",
        "date": "Jul 27, 2021",
        "company": "Faucibus Orci Institute",
        "country": "New Zealand",
        "city": "Campinas",
        "phone": "1-403-634-0276"
      },
      {
        "name": "Alfonso Vinson",
        "date": "May 11, 2021",
        "company": "Non Ante Corp.",
        "country": "United Kingdom",
        "city": "Redlands",
        "phone": "1-405-411-6336"
      },
      {
        "name": "Camden David",
        "date": "Aug 6, 2022",
        "company": "Cursus Et LLP",
        "country": "Nigeria",
        "city": "Iguala",
        "phone": "(415) 628-6853"
      },
      {
        "name": "Levi Goff",
        "date": "Nov 3, 2021",
        "company": "Vitae Incorporated",
        "country": "Sweden",
        "city": "Manavgat",
        "phone": "1-545-823-7985"
      },
      {
        "name": "Madaline Leach",
        "date": "Jun 13, 2022",
        "company": "Erat Volutpat Corp.",
        "country": "Chile",
        "city": "Niterói",
        "phone": "1-678-156-9674"
      },
      {
        "name": "Camden David",
        "date": "Aug 6, 2022",
        "company": "Cursus Et LLP",
        "country": "Nigeria",
        "city": "Iguala",
        "phone": "(415) 628-6853"
      },
      {
        "name": "Levi Goff",
        "date": "Nov 3, 2021",
        "company": "Vitae Incorporated",
        "country": "Sweden",
        "city": "Manavgat",
        "phone": "1-545-823-7985"
      },
      {
        "name": "Madaline Leach",
        "date": "Jun 13, 2022",
        "company": "Erat Volutpat Corp.",
        "country": "Chile",
        "city": "Niterói",
        "phone": "1-678-156-9674"
      }
    ];*/
  }

  saveReport(event) {
    this.openfunction();
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  openfunction() {
    this.modalService.open(this.saveReportPopup).result.then((result) => {
      console.log('bbbb');

      //this.closeResult = `Closed with: ${result}`;
    },
      (reason) => {
        console.log(reason)
        this.closeResult = `Dismissed ${this.getsReason(reason)}`;
      }
    );
  }

  private getsReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  saveReportList(event) {
    this.modalService.dismissAll();
    this.item.moduleName = this.item.moduleId;
    this.item.fieldData = this.item.fields;
    //console.log(this.item);
    this.mISReportService.create(this.item).then(
      (response) => {
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
        this.cancelSearch();
      },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      }
    );
  }

  checkColumn(type) {
    console.log(this.item.fields)
    console.log(type)

    const chk = this.item.fields.find((x) => x.fieldName === type)
    if(chk) {
      console.log(chk)
      return true;

    }
  }



  onTableAction(event) {
    console.log('event', event)
  }

  cancelSearch() {
    this._router.routeReuseStrategy.shouldReuseRoute = () => false;
    this._router.onSameUrlNavigation = 'reload';
    this._router.navigate(['/reportviewer/summary-reports']);
  }

  private BindMasterSearchData(item): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.reportSearch(item)
      ]).then(function (response: any) {
        current.data = response[0];
        console.log(response[0].headers);
        //current.totalcount = response.headers.get('totalcount');
        resolve();
      });
    });
  }
}
