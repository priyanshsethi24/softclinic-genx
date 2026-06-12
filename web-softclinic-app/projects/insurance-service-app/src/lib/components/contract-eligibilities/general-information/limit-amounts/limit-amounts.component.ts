import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonMethod, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService, TableActionColumn } from 'pck-general-components';

@Component({
  selector: 'ins-limit-amounts',
  templateUrl: './limit-amounts.component.html',
  styleUrls: ['./limit-amounts.component.scss']
})
export class LimitAmountsComponent implements OnInit {
  @ViewChild("speciality", { static: true }) public specialitySelect: MatSelectComponent;
  @ViewChild("AnnualAmount", { static: true }) public AnnualAmountSelect: MatSelectComponent;
  @ViewChild('AuthorizationLimit', { static: true }) public AuthorizationLimit: InlineEditableTableComponent;
  @ViewChild('listTable', { static: true }) public tableComponent: InlineEditableTableComponent;
  @ViewChild('invoiceTable', { static: true }) public invoiceTabletableComponent: InlineEditableTableComponent;
  @ViewChild('ModelOpen', { static: true }) public modalContent: TemplateRef<any>;
  modalReference: any;
  customLargeWidth = '650px';
  customMediumWidth = '350px';
  customSmallWidth = '150px';
  tableData: Array<{
    isActive: boolean,
    VisitType: string,
    VisitAmount: number,
    LimitQualifiers: string,
    AnnualAmount: number,
    AnnualLimitQualifiers: string,
    termYears: number,
    TermAmount: number,
    TermLimitQualifiers: string
  }>;
  formGroup: FormGroup;
  constructor(public translationService: ResourceTranslationService,
    public common: CommonMethod) { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      speciality: new FormControl(null),
      AmountPattern: new FormControl(null)
    });
    this.getTabledata();
    this.tableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
    this.AuthorizationLimit.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
    this.invoiceTabletableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
  }

  getTabledata() {
    this.tableData = [
      {
        isActive: false,
        VisitType: 'Out Patient(OP)',
        VisitAmount: 0,
        LimitQualifiers: '',
        AnnualAmount: 0,
        AnnualLimitQualifiers: '',
        termYears: 0,
        TermAmount: 0,
        TermLimitQualifiers: ''
      },
      {
        isActive: false,
        VisitType: 'In Patient(IP)',
        VisitAmount: 0,
        LimitQualifiers: '',
        AnnualAmount: 0,
        AnnualLimitQualifiers: '',
        termYears: 0,
        TermAmount: 0,
        TermLimitQualifiers: ''
      },
      {
        isActive: false,
        VisitType: 'Emergency',
        VisitAmount: 0,
        LimitQualifiers: '',
        AnnualAmount: 0,
        AnnualLimitQualifiers: '',
        termYears: 0,
        TermAmount: 0,
        TermLimitQualifiers: ''
      },
      {
        isActive: false,
        VisitType: 'Home Care(HC)',
        VisitAmount: 0,
        LimitQualifiers: '',
        AnnualAmount: 0,
        AnnualLimitQualifiers: '',
        termYears: 0,
        TermAmount: 0,
        TermLimitQualifiers: ''
      }
    ]
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "preview",
      title: this.translationService.translate("Common.View"),
      click: (row: any) => {
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ]

  qualifiers() {
    this.modalReference = this.common.OpenNgbModal(this.modalContent, false, true, null, 'md');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  onClosePopUp() {
    this.modalReference.close();
  }
}
