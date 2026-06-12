import { Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { CommonMethod, Filter, FormValidationService, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DischargeSummaryConfig } from '../../../models/discharge-summary-model';
import { DischargeSummaryService } from '../../../services/discharge-summary-service';
import { SharedService } from '../../../services/shared.service';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'cmn-discharge-summary-setting',
  templateUrl: './discharge-summary-setting.component.html',
  styleUrls: ['./discharge-summary-setting.component.css']
})
export class DischargeSummarySettingComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @Input() submitted: boolean;
  @Input() DischargeSettingformGroup: FormGroup;
  @Input() item: DischargeSummaryConfig;
  customLargeWidth = '650px';
  dischargeData: any;
  reportTemplateData: any;
  facilityId: string;
  dischargeConfigData: Array<DischargeSummaryConfig>;
  tenantId = this.common.getTokenValue("TenantId");
  Filter: Filter = new Filter();
  dischargeDatatemp: any;

  constructor(
    // private paperPrintService: PaperPrintService,
    public common: CommonMethod,
    public dischargeService: DischargeSummaryService,
    private formValidationService: FormValidationService,
    public sharedService: SharedService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.getreporttemplatedata();
  }

  getreporttemplatedata() {
    this.sharedService.fetch_Enum_dischargeType('PatientDischargeTypes').then((response) => {
      this.dischargeConfigData = response;
      this.dischargeDatatemp = response;
      this.prepareDataSource();
    });
  }


  async prepareDataSource() {
    try {
      this.tableComponent.bind(() =>
        new Promise(async (resolve, reject) => {
          try {
            let dataToBind = this.dischargeDatatemp.map(e => ({ ...e, data: '' })); // clone with empty headings

            if(this.facilityId) {
              const res = await this.dischargeService.getAllDataOfSummary(this.Filter, '', this.facilityId);
              this.dischargeData = res.body;

              if(this.dischargeData && this.dischargeData.length > 0) {
                dataToBind = this.dischargeDatatemp.map(e => {
                  const match = this.dischargeData.find(x => x.dischargeType === e.id);
                  return {
                    ...e,
                    data: match ? match.dischargeHeading : ''
                  };
                });
              }
            }

            resolve(dataToBind); // Always resolve with final mapped data (new array reference)
          } catch(error) {
            console.error('Error in discharge data fetch:', error);
            reject(error);
          }
        })
      );

      this.tableComponent.refresh(); // Trigger UI update
    } catch(error) {
      console.error('Error in prepareDataSource:', error);
    }
  }


  onChangeData(event: any, row: any) {
  }

  editDataBind(event: any) {
    /*   if(event && event.facilityId == undefined && event.facilityId == null) {
        this.formValidationService.showFailerToast(
          this.translationService.translate("")
        );
      } */
  }

  onRowEdit(event: any) {
    if(!this.item) {
      this.item = new DischargeSummaryConfig();
    }
    this.item.DischargeType = event.id;
    this.item.DischargeHeading = event.data;
    this.item.facilityId = this.facilityId;
    if(this.dischargeData) {
      const dischargeSummarydata = this.dischargeData.find(x => x.dischargeType == event.id);
      console.log("dischargeSummarydata", dischargeSummarydata);

      if(dischargeSummarydata) {
        this.dischargeService.update(this.item, dischargeSummarydata).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.DischargeSettingformGroup, rejected);
          }
        );
      } else {
        // Create a new record if not found
        this.dischargeService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            this.tableComponent.refresh();
          },
          (rejected: RejectedResponse) => {
            this.formValidationService.BindServerErrors(this.DischargeSettingformGroup, rejected);
          }
        );
      }
    } else {
      console.error("dischargeData is null or not an array");
      this.dischargeService.create(this.item).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.SaveMsg")
          );
          this.tableComponent.refresh();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.DischargeSettingformGroup, rejected);
        }
      );
    }
  }

}
