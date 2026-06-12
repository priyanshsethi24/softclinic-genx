import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { SharedService } from '../../../../services/shared.service';
import { CommonDropdownModel, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { BaseRateplanService } from '../../../../services/baserateplan-service';
import { Observable, Subject } from 'rxjs';
import { BaseRateplanDetailsModel } from '../../../../models/baserateplan-model';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { CommonDropdownWithModuleIdModel } from '../../../../models/invoice-master';

@Component({
  selector: 'acc-rate-search-criteria',
  templateUrl: './rate-search-criteria.component.html',
  styleUrls: ['./rate-search-criteria.component.scss']
})
export class RateSearchCriteriaComponent implements OnInit {
  @ViewChild("tariffsName", { static: true }) public tariffsNameSelect: MatSelectComponent;
  @ViewChild("modificationValue", { static: true }) public modificationValueSelect: MatSelectComponent;
  @ViewChild("Roundoff", { static: true }) public RoundoffSelect: MatSelectComponent;
  @Input() item: BaseRateplanDetailsModel;
  focus$ = new Subject<string>();
  click$ = new Subject<string>();
  modificationValueData: CommonDropdownModel[];
  tariffsValueData: CommonDropdownModel[];
  setTariffsClass: boolean;
  roundOffValueData: CommonDropdownModel[];
  filterValueData: CommonDropdownModel[];
  filter: string;
  searching: boolean;
  servicesList: any;
  searchFailed: boolean;
  serviceName: any;
  filterId: any;
  @Input() searchcriteriaformGroup: FormGroup;
  @Output() setClasstariffsData = new EventEmitter<any>();

  constructor(public sharedService: SharedService,
    public baseRatePlnaService: BaseRateplanService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }

  ngOnInit(): void {
    this.searchcriteriaformGroup = new FormGroup({
      tariffsName: new FormControl(null),
      modificationValue: new FormControl(null),
      Roundoff: new FormControl(null),
      filterby: new FormControl(null),
      filtervalue: new FormControl(null),
    });
    this.baseRatePlnaService.fetchOdata("", "").then((response: any) => {
      this.tariffsValueData = response.value;
    });
    this.sharedService.getdiscountmethodlist().then((response) => {
      this.modificationValueData = response;
    });
    this.sharedService.getroundOffValuelist().then((response) => {
      this.roundOffValueData = response;
    });
    this.sharedService.getfilterValuelist().then((response) => {
      this.filterValueData = response;
    });
  }

  search = (text$: Observable<string>) =>
    text$.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      tap(() => {
        this.searching = true;
      }),
      switchMap((term) =>
        term === "" || term.toString().length < 2
          ? []
          : new Promise((resolve, reject) => {
            this.BindServiceMasterData(term).then(() => {
              resolve(this.servicesList);
              if (this.servicesList.length > 0) return this.servicesList;
              else {
                this.formValidationService.showFailerToast(
                  this.translationService.translate("Common.NodataFound")
                );
                return;
              }
            });
          })
      ),
      catchError(() => {
        this.searchFailed = true;
        this.searching = false;
        return [];
      })
    );

  formatter(value: any) {
    if (value.name) return value.name;
  }

  public onInvestigationchange(event) {
    this.filterId = event;
  }

  BindServiceMasterData(term): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        // this.sharedService.investigationsearchOtherOrderData(term),
        this.sharedService.GetAllServiceSearch(term, this.filter)
      ]).then((response: any) => {
        current.servicesList = [];

        // const lab = response[0];

        // lab.forEach((element: any) => {
        //   var data = new CommonDropdownWithModuleIdModel()
        //   data.displayName = "laboratory";
        //   data.name = element.name;
        //   data.moduleId = element.id;
        //   data.id = element.serviceCode;
        //   current.servicesList.push(data);
        // });

        const otherServices = response[0];
        // otherServices.forEach(element => {
        //   var found = lab.find(x => x.serviceCode == element.id);
        //   if(found) {
        //     otherServices.splice(element, 1);
        //   }
        // });
        otherServices.forEach((element: CommonDropdownWithModuleIdModel) => {
          element.displayName = "otherServices";
          element.moduleId = element.id;
          current.servicesList.push(element);
        });
        resolve();
      });
    });
  }


  radioChange(val) {
    if(val === "standardtariffs") {
      this.setTariffsClass = false;

    } else if(val === "billingclasstariffs") {
      this.setTariffsClass = true;
    }

    this.setClasstariffsData.emit(this.setTariffsClass)
  }

  radioChangeService(value) {
    this.baseRatePlnaService.baseRateServiceType.next(value);
  }

  onfilterChange(event) {
    if(event == 'ServiceWise') {
      this.filter = 'service'
    }
    else if(event == 'ServiceGroupWise') {
      this.filter = 'servicegroup'
    }
    else if(event = 'ServiceTypewise') {
      this.filter = 'servicetype'
    }
    this.baseRatePlnaService.baseRateServiceType.next(this.filter);
  }
}