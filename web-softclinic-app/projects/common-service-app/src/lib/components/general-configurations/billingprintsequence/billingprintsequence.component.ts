import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { BillingPrintSequence } from '../../../models/Billing-Print-Sequence';
import { FormGroup } from '@angular/forms';
import { CommonMethod, Filter, FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
import { BillingPrintSequenceService } from '../../../services/billing-print-sequence-service';
import { RejectedResponse } from 'pck-api';


@Component({
  selector: 'cmn-billingprintsequence',
  templateUrl: './billingprintsequence.component.html',
  styleUrls: ['./billingprintsequence.component.css']
})
export class BillingprintsequenceComponent implements OnInit {

  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;

  @Input() item: BillingPrintSequence;
  @Input() BillingPrintSequenceformGroup: FormGroup;

  customLargeWidth = '650px';
  servicegroupdata: any;
  facilityId: string;
  serviceData: any;
  Filter: Filter = new Filter();
  billingConfigData: Array<BillingPrintSequence>;
  billingSummury: any;
  allSequences: string[] = [];
  tenantId: any;

  constructor(
    public sharedService: SharedService,
    public BillingPrintService: BillingPrintSequenceService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) { }

  ngOnInit(): void {
    this.tenantId = this.common.getTokenValue('TenantId');
    this.getreporttemplatedata();
  }


  getreporttemplatedata() {
    this.sharedService.ServiceGroupName().then((response) => {
      this.billingConfigData = response;
      this.servicegroupdata = response;
      this.prepareDataSource();
    });
  }

  async prepareDataSource() {
    try {
      this.tableComponent.bind(() =>
        new Promise(async (resolve, reject) => {
          try {
            let dataToBind = this.servicegroupdata.map(e => ({ ...e, data: '' })); // clone with empty headings

            if (this.facilityId) {
              const res = await this.BillingPrintService.getdataBytenantAndFacility(this.facilityId, this.tenantId);
              this.billingSummury = res;

              if (this.billingSummury && this.billingSummury.length > 0) {
                dataToBind = this.servicegroupdata.map(e => {
                  const match = this.billingSummury.find(x => x.serviceGroupId === e.serviceGroupId);
                  const seq = match ? match.sequence : '';

                  if (seq) {
                    this.allSequences.push(seq);
                  }
                  return {
                    ...e,
                    data: match ? match.sequence : ''
                  };
                });
              }
            }

            if (dataToBind.length > 0) {
              resolve(dataToBind);
            }

          } catch (error) {
            console.error('Error in discharge data fetch:', error);
            reject(error);
          }

          this.validateRows();
        })
      );

      this.tableComponent.refresh(); // Trigger UI update
    } catch (error) {
      console.error('Error in prepareDataSource:', error);
    }
  }


  onChangeData(event: any, row: any) {
  }

  validateRows() {
    this.tableComponent.validateRow = ((row) => {
      if (this.allSequences.map(String).includes(row.data)) {
        return this.translationService.translate("Common.DublicateSequence");
      }
    });
  }

  onRowEdit(event: any) {
    if (!this.item) {
      this.item = new BillingPrintSequence();
    }
    this.item.ServiceGroupId = event.serviceGroupId;
    this.item.Sequence = event.data;
    this.item.facilityId = this.facilityId;
    this.item.ServiceGroupName = event.serviceGroupName;
    if (this.billingSummury) {
      const serviceSummarydata = this.billingSummury.find(x => x.serviceGroupId == event.serviceGroupId);

      if (serviceSummarydata) {
        this.BillingPrintService.update(this.item, serviceSummarydata).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.BillingPrintSequenceformGroup, rejected);
          }
        );
      } else {
        this.BillingPrintService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.tableComponent.refresh();
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.BillingPrintSequenceformGroup, rejected);
          }
        );
      }
    } else {
      this.BillingPrintService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.tableComponent.refresh();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.BillingPrintSequenceformGroup, rejected);
        }
      );
    }
  }

}
