import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { FormValidationService, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
import { BaseRateplanService } from '../../../../services/baserateplan-service';
import { BaseRateplanDetailsModel, BaseRateplanModel } from '../../../../models/baserateplan-model';
import { MatPaginator } from '@angular/material/paginator';


@Component({
  selector: 'acc-rate-service-details',
  templateUrl: './rate-service-details.component.html',
  styleUrls: ['./rate-service-details.component.scss']
})
export class RateServiceDetailsComponent implements OnInit {
  @ViewChild("listTable", { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @Input() serviceDetailsformGroup: FormGroup;
  @Output() serviceDetails = new EventEmitter<any>();
  @Input() item: BaseRateplanModel;
  selectedFilter: any;
  customLargeWidth = '650px';
  submitted = false;
  private regex: RegExp = new RegExp(/^\d*\.?\d{0,5}$/g);
  private specialKeys: Array<string> = ['Backspace', 'Tab', 'End', 'Home', 'ArrowLeft', 'ArrowRight', 'Del', 'Delete'];
  data = new Array<BaseRateplanDetailsModel>();
  serviceData: any;
  fetchingData = false;

  constructor(public baseRateplanService: BaseRateplanService,
    public sharedService: SharedService,
    public formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,) {
    this.baseRateplanService.baseRateServiceType.subscribe((value) => {
      this.showServiceEntries(value);
    })

  }

  ngOnInit(): void {
    this.data = this.item.baseRatePlanDetails;
    // this.prepareDataSource();
    this.bindformGroup();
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
    if(this.fetchingData) {
      return;
    }
    this.fetchingData = true;
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        if(this.selectedFilter) {
          this.BindMasterData()
            .then(() => {
              this.serviceData = [];
              if(this.data == null) {
                resolve(this.item.baseRatePlanDetails);
              } else {
                this.item.baseRatePlanDetails.forEach((x) => {
                  const found = this.data.find(ele => ele.serviceId == x.serviceId);
                  if(found) {
                    x.defaultRate = found.defaultRate;
                    // x.ratePlanRate = found.defaultRate;
                    x.minimumRate = found.minimumRate;
                    x.maximumRate = found.maximumRate;
                    x.baseRateplanId = found.baseRateplanId;
                    x.id = found.id;
                  }
                  // else {
                  //   x.ratePlanRate = 0;
                  // }
                  this.serviceData.push(x);
                });
                if(this.selectedFilter.priceFilter == 'servicewithprice') {
                  const servicewithprice = this.item.baseRatePlanDetails.filter(x => x.defaultRate != 0 && x.defaultRate != null);
                  resolve(servicewithprice);
                }
                else if(this.selectedFilter.priceFilter == 'servicewithoutprice') {
                  const servicewithoutprice = this.item.baseRatePlanDetails.filter(x => x.defaultRate == 0 || x.defaultRate == null);
                  resolve(servicewithoutprice);
                }
                else {
                  resolve(this.item.baseRatePlanDetails);
                }
              }
            })
            .catch((reason) => {
              reject(reason);
            })
            .finally(() => {
              this.fetchingData = false;
            });
        } else {
          this.fetchingData = false;
          resolve(this.item.baseRatePlanDetails);
        }
      })
    );
    this.tableComponent.refresh();
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getServiceByFilter(this.selectedFilter.filterby, this.selectedFilter.filterValue)
      ]).then(function (response) {
        current.item.baseRatePlanDetails = response[0];
        resolve();
      });
    });
  }


  onRowEdit(event: any) {
    // event.defaultRate = event.ratePlanRate;
    this.submitted = true;
    if(this.serviceDetailsformGroup.invalid) {
      return;
    }
  }

  saveData(row: any) {
    // row.defaultRate = row.ratePlanRate;
    if(!row.allowMinMaxAmount) {
      row.minimumRate = row.defaultRate;
      row.maximumRate = row.defaultRate;
    }
    else {
      if(row.minimumRate && row.maximumRate) {
        if (Number(row.minimumRate) > Number(row.maximumRate)) {
          this.formValidationService.showFailerToast(this.translationService.translate('Insurance.MaxRateValidation'));
        }
        else if (row.defaultRate && ((Number(row.defaultRate) < Number(row.minimumRate)) || (Number(row.defaultRate) > Number(row.maximumRate)))) {
          this.formValidationService.showFailerToast(this.translationService.translate('Insurance.RatePlanValidation'));
        }
      }
    }

    this.submitted = true;
    if(this.serviceDetailsformGroup.invalid) {
      return;
    }
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  bindformGroup() {
    this.serviceDetailsformGroup = new FormGroup({
      Rateplan: new FormControl(),
    })
  }

  showServiceEntries(value) {
    this.selectedFilter = value;
    // this.tableComponent.refresh();
    this.prepareDataSource();
  }
}
