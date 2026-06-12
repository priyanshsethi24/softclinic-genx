import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { CurrencyConverationRateModel } from '../../../models/currency-converation-rate-model';
import { ExchangeDetailModel } from '../../../models/exchange-detail-model';
import { CurrencyConverationRateService } from '../../../services/currency-conversation-rate-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'acc-exchange-detail',
  templateUrl: './exchange-detail.component.html',
  styleUrls: ['./exchange-detail.component.scss']
})
export class ExchangeDetailComponent implements OnInit {
  @ViewChild('ToCurrency', { static: false })
  public ToCurrencyComponent: MatSelectComponent;
  submitted: boolean;
  @Input() mainitem: CurrencyConverationRateModel;
  itemexchange: CurrencyConverationRateModel = new CurrencyConverationRateModel();
  @Output()
  onNewRowAdd = new EventEmitter<any>();
  @Input() facilityName: string;
  @ViewChild('exChangeDetailTable', { static: true })
  exchangeDetailformGroup: FormGroup;
  //toCurrencyData: any = [];
  IsEditMode: boolean;
  edititemIndex: number = 0;
  @Input() public exchangeId: string;
  constructor(private modalService: NgbModal,
    private currencyConverationRateService: CurrencyConverationRateService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    private router: Router,
    private route: ActivatedRoute) { }

  get f() {
    return this.exchangeDetailformGroup.controls;
  }

  ngOnInit() {
    this.itemexchange = new CurrencyConverationRateModel();
    this.itemexchange.fromCurrencyCode = "Indian Rupees";
    this.itemexchange.fromCurrencyValue = 1;
    this.sharedService.getcurrencylist("", "").then((response: any) => {
      //this.toCurrencyData = response.value;
      this.ToCurrencyComponent.setDataSource(response.value);
    })
    this.exchangeDetailformGroup = new FormGroup({
      FromCurrency: new FormControl({ value: '', disabled: true }),
      ToCurrency: new FormControl(null),
      Comments: new FormControl(null),
      FromCurrencyValue: new FormControl(null),
      ToCurrencyValue: new FormControl(null),
    });
    this.route.params.subscribe((params) => {
      var id = this.exchangeId;
      if(id) {
        this.currencyConverationRateService
          .getcurrencyconversationrate(id)
          .then((response) => {
            ////response.fromCurrencyValue = response.fromCurrencyValue * response.toCurrencyValue;
            this.itemexchange = response;
          });
      }
    });
  }
  onTextAreaValueChange(field) {
    this.itemexchange[field.text] = field.value;
  }

  onToCurrencySelection(event: any) {
    this.itemexchange.toCurrencyCode = event;
  }

  onTextValueChange(field) {
    this.itemexchange[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.exchangeDetailformGroup.markAllAsTouched();
    this.submitted = true;
    if(this.exchangeDetailformGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    this.itemexchange.facilityCode = this.facilityName;
    this.itemexchange.authorized = false;
    this.itemexchange.fromCurrencyValue = 1;
    ////  this.itemexchange.fromCurrencyValue = this.itemexchange.fromCurrencyValue / this.itemexchange.toCurrencyValue;
    if(this.itemexchange.id) {
      this.currencyConverationRateService
        .update(this.itemexchange)
        .then((response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          this.onNewRowAdd.emit();
          this.modalService.dismissAll();
          this.submitted = false;
        });
    } else {
      this.currencyConverationRateService.create(this.itemexchange).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.onNewRowAdd.emit();
          this.modalService.dismissAll();
          this.submitted = false;
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.exchangeDetailformGroup, rejected);
        }
      );
    }
  }
  onBackClick() {
    this.modalService.dismissAll();
  }
}