import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { ServiceTariffByOrganisationbedwise } from '../../../models/service-tariff-by-organisationbedwise';
import { ServicesService } from '../../../services/services-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-organisation-bedwise',
  templateUrl: './organisation-bedwise.component.html',
  styleUrls: ['./organisation-bedwise.component.css']
})
export class OrganisationBedwiseComponent implements OnInit {

  @ViewChild('OrganizationBedWiseTarrifDetail', { static: true }) public OrganizationBedWiseTarrifDetail: InlineEditableTableComponent;
  organisationbedwiseData: ServiceTariffByOrganisationbedwise[] = [];
  orgBedWiseData: CommonDropdownModel[] = [];
  showOrganizationbedwiseCreateButton: boolean = true;
  OrganizationData: CommonDropdownModel[] = [];
  bedData: CommonDropdownModel[] = [];

  constructor(public servicesService: ServicesService,
    public translationService: ResourceTranslationService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private sharedservice: SharedService) { }

  ngOnInit(): void {
    this.sharedservice.getOrganizationList("", "").then((response: any) => {
      this.OrganizationData = response.value;
    });
    this.sharedservice.getBedList("isPatientsFinancialBillingClass eq true", "", false, "").then((response) => {
      this.bedData = response.value;
    });
    this.bindcompo();
  }

  public bindcompo() {
    this.OrganizationBedWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.organisationbedwiseData);
      })
    );
  }

  public getOrgBedData() {
    return this.OrganizationBedWiseTarrifDetail.dataSource.data;
  }

  public addOrganizationBedwiseitem() {
    let item = new ServiceTariffByOrganisationbedwise();
    item.organisationId = undefined;
    item.bedId = undefined;
    item.tariffAmount = item.tariffAmount;
    this.OrganizationBedWiseTarrifDetail.addItem(item);
  }

  getOrgName(id: string) {
    if (this.OrganizationData == undefined || this.OrganizationData == null || this.OrganizationData.length <= 0) { return ""; }
    return this.OrganizationData.find(x => x.id === id) ? this.OrganizationData.find(x => x.id === id).displayName : "";
  }

  public setOrgBedData(data) {
    this.organisationbedwiseData = data;
    this.OrganizationBedWiseTarrifDetail.refresh();
    if(data.length) {
      this.showOrganizationbedwiseCreateButton = true;
    }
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

}
