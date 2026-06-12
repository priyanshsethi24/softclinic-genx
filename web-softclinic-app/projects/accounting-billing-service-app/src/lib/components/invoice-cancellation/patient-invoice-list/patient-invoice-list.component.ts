import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { BillingService } from '../../../services/billing-service';
import { CommonMethod, Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'acc-patient-invoice-list',
  templateUrl: './patient-invoice-list.component.html',
  styleUrls: ['./patient-invoice-list.component.scss']
})
export class PatientInvoiceListComponent implements OnInit {
  @ViewChild("InvoiceItem", { static: true }) public tableComponent: InlineEditableTableComponent;
  @Input() patientId: string;
  @Input() fromDate: string;
  @Input() toDate: string;
  @Output() closeModal = new EventEmitter<any[]>();
  invoiceData = [];
  customLargeWidth = '650px';
  isSaveDisabled: boolean = false;
  selelctedInvoice: any;

  constructor(public billingService: BillingService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public common: CommonMethod,
    private datepipe: DatePipe) { }

  ngOnInit(): void {
    this.bindpatientInvoiceTable();
  }

  bindpatientInvoiceTable() {
    this.tableComponent.bind(() =>
      new Promise(async (resolve, reject) => {
        try {
          await this.getPatientInvoicedetails();
          this.invoiceData.forEach(element => {
            element.displayinvoiceDatetime = this.datepipe.transform(element.invoiceDatetime, this.common.dateTimepipeFormat);
          });
          resolve(this.invoiceData);
        } catch(error) {
          console.error('Error in bindpatientInvoiceTable:', error);
          reject(error);
        }
      })
    );
    this.tableComponent.refresh();
  }

  getPatientInvoicedetails() {
    var filter = new Filter()
    return this.billingService.getInvoiceMaterData(filter, this.patientId, this.fromDate, this.toDate).then((res) => {
      if(res && res.length > 0) {
        this.invoiceData = res;
      } else {
        this.invoiceData = [];
      }
    }).catch((error) => {
      console.error('Error fetching patient invoice details:', error);
      this.invoiceData = [];
    });
  }

  onClosePopUp() {
    this.closeModal.emit();
  }



  selectcheck(data) {
    this.selelctedInvoice = data;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(this.selelctedInvoice?.length == 0) {
      this.formValidationService.showFailerToast(this.translationService.translate("Billing.LoadOrderValidation"));
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    else {
      this.closeModal.emit(this.selelctedInvoice);
    }
  }
}
