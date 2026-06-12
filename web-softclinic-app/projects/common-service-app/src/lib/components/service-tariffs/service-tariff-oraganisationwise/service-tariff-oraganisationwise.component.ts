import { DatePipe } from '@angular/common';
import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent, ResourceTranslationService } from 'pck-general-components';
import { ServiceTariffByOrganisation } from '../../../models/service-tariff-by-organisation';
import { ServicesService } from '../../../services/services-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-service-tariff-oraganisationwise',
  templateUrl: './service-tariff-oraganisationwise.component.html',
  styleUrls: ['./service-tariff-oraganisationwise.component.css']
})
export class ServiceTariffOraganisationwiseComponent implements OnInit {

  @ViewChild('OrganizationWiseTarrifDetail', { static: true }) public OrganizationWiseTarrifDetail: InlineEditableTableComponent;
  oraganisationData: ServiceTariffByOrganisation[] = [];
  OrganizationData: CommonDropdownModel[] = [];
  showOrganizationwiseCreateButton: boolean = true;

  //orgData: ServiceTariffByOrganisation[] = [];

  constructor(private router: Router,
    public servicesService: ServicesService,
    public translationService: ResourceTranslationService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private sharedservice: SharedService) { }

  ngOnInit(): void {
    this.sharedservice.getOrganizationList("", "").then((response: any) => {
      this.OrganizationData = response.value;
    });
    this.bindcompo();
  }

  public bindcompo() {
    this.OrganizationWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.oraganisationData);
      })
    );

  }

  public getOrgData() {
    return this.OrganizationWiseTarrifDetail.dataSource.data;
  }

  public setOrgData(data) {
    this.oraganisationData = data;
    this.OrganizationWiseTarrifDetail.refresh();
    if(data.length) {
      //this.bedWiseTarrifdisabled = true;
      this.showOrganizationwiseCreateButton = true;
    }
  }

  public addOrganizationwiseitem() {
    let item = new ServiceTariffByOrganisation();
    item.organisationId = undefined;
    item.tariffAmount = item.tariffAmount;
    this.OrganizationWiseTarrifDetail.addItem(item);
  }

  getOrgName(id: string) {
    if (this.OrganizationData == undefined || this.OrganizationData == null || this.OrganizationData.length <= 0) { return ""; }
    return this.OrganizationData.find(x => x.id === id) ? this.OrganizationData.find(x => x.id === id).displayName : "";
  }


}
