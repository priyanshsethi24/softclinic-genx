import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { BedwiseTarrifModel } from '../../../models/bed-wise-tarrif-model';
import { DoctorwiseTarrifService } from '../../../services/doctor-wise-tarrif-service';
import { ServicesService } from '../../../services/services-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-service-tariff-bedwise',
  templateUrl: './service-tariff-bedwise.component.html',
  styleUrls: ['./service-tariff-bedwise.component.css']
})
export class ServiceTariffBedwiseComponent implements OnInit {

  @ViewChild('BedWiseTarrifDetail', { static: true }) public BedWiseTarrifDetail: InlineEditableTableComponent;
  bedBindData: BedwiseTarrifModel[] = [];
  bedData: CommonDropdownModel[] = [];
  showBedWiseTarriffCreateButton: boolean = true;

  constructor(private router: Router,
    public servicesService: ServicesService,
    public translationService: ResourceTranslationService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private sharedservice: SharedService) { }

  ngOnInit(): void {
    this.bindcompo1();
    this.sharedservice.getBedList("isPatientsFinancialBillingClass eq true", "", false, "").then((response) => {
      this.bedData = response.value;
    });
    //this.fetchbedData();
  }

  public fetchbedData() {
    this.BedWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.bedBindData);
      })
    );
  }

  public setBedDataInfo(data) {
    console.log(data);
    this.bedBindData = data;
    this.BedWiseTarrifDetail.refresh();
    if(data.length) {
      //this.bedWiseTarrifdisabled = true;
      this.showBedWiseTarriffCreateButton = true;
    }
    //
  }

  public bindcompo1() {
    this.BedWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.bedBindData);
      })
    );
    this.BedWiseTarrifDetail.validateRow = ((row: BedwiseTarrifModel) => {
      var existingType1 = this.BedWiseTarrifDetail.dataSource.data.filter((x) => x.bedId === row.bedId);
      if(existingType1.length > 1) {
        return this.translationService.translate("PatientOrder.OrderItemAddedValidation");
      }
      if(row.bedId == "00000000-0000-0000-0000-000000000000" || row.bedId == null) {
        return this.translationService.translate("PatientOrder.DoctorNameValidation");
      }
    });
    this.BedWiseTarrifDetail.refresh();
  }

  getBedName(id: string) {
    if(id === undefined) {
      return;
    } else {
      var docname = '';
      if(this.bedData.length > 0) {
        docname = this.bedData.find(x => x.id === id) ? this.bedData.find(x => x.id === id).displayName : "";
      }
      return docname;
    }
  }

  public addBedWiseTarrifitem() {
    let item = new BedwiseTarrifModel();
    item.bedId = undefined;
    item.tariffAmount = item.tariffAmount;
    this.BedWiseTarrifDetail.addItem(item);
  }

  public getBedData() {
    return this.BedWiseTarrifDetail.dataSource.data;
  }

}
