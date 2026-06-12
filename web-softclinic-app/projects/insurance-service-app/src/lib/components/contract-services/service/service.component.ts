import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonMethod, InlineEditableTableComponent, ResourceTranslationService, TableActionColumn } from 'pck-general-components';

@Component({
  selector: 'ins-service',
  templateUrl: './service.component.html',
  styleUrls: ['./service.component.scss']
})
export class ServiceComponent implements OnInit {
  @ViewChild("tableComponent", { static: true }) public TableComponent: InlineEditableTableComponent;
  @ViewChild("serviceTableComponent", { static: true }) public ServiceTableComponent: InlineEditableTableComponent;
  formGroup: FormGroup;
  tableData: Array<{
    DiscApplicable: boolean
    ServiceCode: string,
    ServiceGroup: string,
  }>
  serviceTableData: Array<{
    ServiceName: string,
    DiscApplicable: boolean
    DiscOverride: string,
    CoPayApplicable: boolean,
    CopayOverride: string,
    Minimim: number,
    Maximum: number,
    AmountLimitApplicable: boolean,
    AuthoAmount: string,
    PreAuthReq: boolean,
    PreAuthoDef: string,
    SpecialTariffs: number
    ConsolidateInfo: string
  }>;

  constructor(
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      visitType: new FormControl(""),
      serviceName: new FormControl(""),
      minimum: new FormControl(""),
      maximum: new FormControl(""),
      specialTariffs: new FormControl(""),
      consolidateInfo: new FormControl(""),
    })

    this.tableData = [
      {
        DiscApplicable: true,
        ServiceCode: "LAB",
        ServiceGroup: 'Laboratory Service Group',
      },
      {
        DiscApplicable: true,
        ServiceCode: "RAD",
        ServiceGroup: 'Radiology Service Group',
      },
      {
        DiscApplicable: true,
        ServiceCode: "xxxxxx",
        ServiceGroup: 'xxxxxxxxxxxxxxxxxx',
      }
    ]
    this.TableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
    this.serviceTableData = [
      {
        ServiceName: 'Laboratory',
        DiscApplicable: true,
        DiscOverride: "",
        CoPayApplicable: true,
        CopayOverride: "",
        Minimim: 10,
        Maximum: 20,
        AmountLimitApplicable: true,
        AuthoAmount: "",
        PreAuthReq: true,
        PreAuthoDef: "",
        SpecialTariffs: 200,
        ConsolidateInfo: "xxxxxxxxxxxxxxx"
      },
      {
        ServiceName: 'Liver Function Test',
        DiscApplicable: true,
        DiscOverride: "",
        CoPayApplicable: true,
        CopayOverride: "",
        Minimim: 12,
        Maximum: 22,
        AmountLimitApplicable: true,
        AuthoAmount: "",
        PreAuthReq: true,
        PreAuthoDef: "",
        SpecialTariffs: 220,
        ConsolidateInfo: "xxxxxxxxxxxxxxx"
      }
    ]
    this.ServiceTableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.serviceTableData);
      })
    );
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: this.translationService.translate("Common.Edit"),
      click: (row: any) => {
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: this.translationService.translate("Common.Delete"),
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ]

}
