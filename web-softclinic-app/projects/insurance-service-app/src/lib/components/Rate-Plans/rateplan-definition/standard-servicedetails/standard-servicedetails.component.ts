import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
import { MatPaginator } from '@angular/material/paginator';
import { RatePlanDefinitionModel, RateplanDetails } from '../../../../models/reteplan-definition-model';
import { RatePlanService } from '../../../../services/rateplan.service';

@Component({
  selector: 'ins-standard-servicedetails',
  templateUrl: './standard-servicedetails.component.html',
  styleUrls: ['./standard-servicedetails.component.scss']
})
export class StandardServicedetailsComponent implements OnInit {

  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @Input() serviceDetailsformGroup: FormGroup;
  @Input() itemRatePlan: RatePlanDefinitionModel;
  @Output() serviceDetails = new EventEmitter<any>();
  item: RateplanDetails;
  customLargeWidth = '650px';
  baseRateId: string;
  serviceId: string;
  selectedFilter: any;
  data = [];
  submitted = false;
  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Del', 'Delete'];
  constructor(public sharedService: SharedService,
    public ratePlanService: RatePlanService,
    public formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,) {
    this.ratePlanService.rateServiceType.subscribe((value) => {
      this.showServiceEntries(value);
    });
  }

  ngOnInit(): void {
    if(this.itemRatePlan.ratePlanDetails == null) {
      this.itemRatePlan.ratePlanDetails = new Array<RateplanDetails>()
    }
    else {
      this.data = this.itemRatePlan.ratePlanDetails;
    }

    this.Bindeditformgroup();
  }

  ngAfterViewInit() {
    this.tableComponent.dataSource.paginator = this.paginator;
  }

  numberOnly(event) {
    let value = event.target.value;
    if (this.specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    let current: string = value;
    const position = event.target.selectionStart;
    const next: string = [current.slice(0, position), event.key == 'Decimal' ? '.' : event.key, current.slice(position)].join('');
    if (next && !String(next).match(this.regex)) {
      event.preventDefault();
    }
  }

  prepareDataSource() {
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        const value = this.selectedFilter;
        this.BindMasterData(value).then(() => {
          if(this.data == null) {
            this.itemRatePlan.ratePlanDetails.forEach((x) => {
              this.item = new RateplanDetails();
              this.item.serviceCode = x.serviceCode;
              this.item.serviceName = x.serviceName;
              this.item.serviceGroup = x.serviceGroup;
              this.item.serviceType = x.serviceType;
              this.item.baseRate = x.baseRate;
            })
            resolve(this.itemRatePlan.ratePlanDetails)
          }
          else {
            this.itemRatePlan.ratePlanDetails.forEach((x) => {
              const servicedata = this.data.find(ele => ele.serviceId == x.serviceId)
              if(servicedata) {
                x.rate = servicedata.rate;
              }
            })
          }
          resolve(this.itemRatePlan.ratePlanDetails);
        }).catch((reason) => {
          reject(reason);
        });
      })
    );
    this.tableComponent.refresh();
  }

  private BindMasterData(value): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getBaseRatePlanDetails(value.baseRateId, value.serviceType),
      ]).then(function (response: any) {
        current.itemRatePlan.ratePlanDetails = response[0];
        resolve();
      });
    });
  }

  onRowEdit(item: any) {
    this.submitted = true;
    if(this.serviceDetailsformGroup.invalid) {
      return;
    }
  }

  Bindeditformgroup() {
    this.serviceDetailsformGroup = new FormGroup({
      rateplanRate: new FormControl(null),
    });
  }

  showServiceEntries(value) {
    this.selectedFilter = value;
    this.prepareDataSource();
  }
}

