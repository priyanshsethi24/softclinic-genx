import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { CurrencyConverationRateModel } from '../../models/currency-converation-rate-model';
import { ExchangeDetailModel } from '../../models/exchange-detail-model';
import { CurrencyConverationRateService } from '../../services/currency-conversation-rate-service';
import { AuditTableComponent } from './audit-table/audit-table.component';
import { ExchangeTableComponent } from './exchange-table/exchange-table.component';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { SharedService } from '../../services/shared.service';

@Component({
  selector: 'acc-currency-converation-rate',
  templateUrl: './currency-converation-rate.component.html',
  styleUrls: ['./currency-converation-rate.component.scss']
})
export class CurrencyConverationRateComponent implements OnInit {
  @ViewChild('facility', { static: false })
  public facilityComponent: MatSelectComponent;

  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('exchangeTableComponent', { static: false }) exchangeTableComponent: ExchangeTableComponent;
  @ViewChild("audit", { static: true }) audit: ElementRef;
  @ViewChild('auditTableComponent', { static: false }) auditTableComponent: AuditTableComponent;

  item: CurrencyConverationRateModel = new CurrencyConverationRateModel();
  detailItem: CurrencyConverationRateModel[] = [];
  public id: string;
  public fname: string;
  public fid: string;
  public disAuth: boolean = true;
  formGroup = new FormGroup({
    FacilityName: new FormControl("", Validators.required),
    FromCurrency: new FormControl(null),
    ApprovedAt: new FormControl(null),
    ApprovedBy: new FormControl(null),
  });
  submitted = false;
  closeResult: string;
  //facilityData: any = [];
  UserData: any = [];
  public authBy: string;
  public facilityCurrency: string;// = "Indian Rupees"
  constructor(public currencyConverationRateService: CurrencyConverationRateService,
    public router: Router,
    public route: ActivatedRoute,
    private sharedService: SharedService,
    public formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
  ) {
  }

  ngOnInit() {
    this.item.fromCurrencyName = "Indian Rupees";
    this.sharedService.getfacilitylist("", "").then((response: any) => {
      //this.facilityData = response.value;
      this.facilityComponent.setDataSource(response.value);
      this.item.facilityCode = response.value[0].id;
    });
  }
  parentFun(data) {
    this.sharedService.getuserlist("name", "name", "").then((response) => {
      this.UserData = response;
      var uname = this.UserData.find(x => x.id === data.approvedby).name;
      this.item.approvedBy = uname;
      //ghfyty
      this.item.approvedAt = data.approvedat;
    });
  }
  facilityChange(event) {
    this.fid = event;
    this.exchangeTableComponent.tableComponent.refresh();
  }
  get f() {
    return this.formGroup.controls;
  }
  getfName(): string {
    this.fname = this.item.facilityCode;
    return this.fname;
  }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  public openContact(content, id: any) {
    this.submitted = true;
    if(this.formGroup.invalid) {
      return;
    }
    const modal = this.modalService.open(content, {
      size: "lg",
    });
  }

  public openAudit(audit) {
    const modal = this.modalService.open(audit, {
      size: "lg",
    });
  }

  onNewRowAddinDetail(event: any) {
    this.exchangeTableComponent.tableComponent.refresh();
  }

  onExchangeDetailEdit(event: any) {
    this.id = event.id;
    this.openContact(this.content, this.id);
  }
  ondisblebtn(event) {
    this.disAuth = event;
  }
  approved() {
    var updateText = this.translationService.translate("Common.WantToUpdateRecord");
    Swal.fire({
      title: 'Are you sure?',
      text: updateText,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, update it!'
    }).then((result) => {
      var update = this.translationService.translate("Swal.Updated");
      if(result.value) {
        this.currencyConverationRateService.authlist().then((response: any) => {
        });
        Swal.fire(update, '', 'success')
      }
      this.exchangeTableComponent.tableComponent.refresh();
      this.disAuth = true;
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    const modalElement = document.querySelector('.modal.show');
    if (modalElement) return;
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.approved();
      return;
    }
  }
}

