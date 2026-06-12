import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DoctorwiseTarrifModel } from '../../../models/doctor-wise-tarrif-model';
import { CurrencyMasterService } from '../../../services/currency-master-service';
import { ServicesService } from '../../../services/services-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-service-tariff-doctorwise',
  templateUrl: './service-tariff-doctorwise.component.html',
  styleUrls: ['./service-tariff-doctorwise.component.css']
})
export class ServiceTariffDoctorwiseComponent implements OnInit {

  @ViewChild('DoctorWiseTarrifDetail', { static: true }) public DoctorWiseTarrifDetail: InlineEditableTableComponent;
  @ViewChild("BaseCurrencyList", { static: true }) public BaseCurrencyListComponent: MatSelectComponent;
  allDoctorData: DoctorwiseTarrifModel[] = [];
  @Input() currency;
  doctorData: CommonDropdownModel[] = [];
  showDoctorCreateButton: boolean = true;
  BaseCurrencyTypeData: CommonDropdownModel[] = [];

  constructor(public servicesService: ServicesService,
    public translationService: ResourceTranslationService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private currencyMasterService: CurrencyMasterService,
    private sharedservice: SharedService) { }

  ngOnInit(): void {
    this.sharedservice.getdoctor().then((response) => {
      this.doctorData = response;
    });
    this.currencyMasterService.fetchOdata("", "").then((response: any) => {
      this.BaseCurrencyTypeData = response.value;
      this.BaseCurrencyListComponent?.setDataSource(response.value);
    });
    this.bindcompo();
  }

  public bindcompo() {
    this.DoctorWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.allDoctorData);
      })
    );

  }

  public setData(data) {
    this.allDoctorData = data;
    if(data.length) {
      this.showDoctorCreateButton = true;
    }
    this.DoctorWiseTarrifDetail.refresh();
  }

  public additem() {
    let item = new DoctorwiseTarrifModel();
    item.doctorId = undefined;
    item.baseCurrencyId = this.currency;
    item.tariffAmount = item.tariffAmount;
    this.DoctorWiseTarrifDetail.addItem(item);
  }

  getDoctorName(id: string) {
    if(id === undefined) {
      return;
    } else {
      var docname;
      if(this.doctorData.length > 0) {
        docname = this.doctorData.find(x => x.id === id) ? this.doctorData.find(x => x.id === id).displayName : "";
      }
      return docname;
    }
  }

  getbaseCurrencyName(id: string) {
    if (this.BaseCurrencyTypeData == undefined || this.BaseCurrencyTypeData == null || this.BaseCurrencyTypeData.length <= 0) { return ""; }
    return this.BaseCurrencyTypeData.find(x => x.id === id) ? this.BaseCurrencyTypeData.find(x => x.id === id).displayName : "";
  }

  public getData() {
    return this.DoctorWiseTarrifDetail.dataSource.data;
  }


}
