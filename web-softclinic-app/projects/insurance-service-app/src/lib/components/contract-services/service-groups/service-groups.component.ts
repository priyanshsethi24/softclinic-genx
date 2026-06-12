import { Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonMethod, InlineEditableTableComponent, ResourceTranslationService, TableActionColumn } from 'pck-general-components';

@Component({
  selector: 'ins-service-groups',
  templateUrl: './service-groups.component.html',
  styleUrls: ['./service-groups.component.scss']
})
export class ServiceGroupsComponent implements OnInit {
  formGroup: FormGroup;
  @ViewChild("tableComponent", { static: true }) public TableComponent: InlineEditableTableComponent;
  @ViewChild('ModelOpen', { static: true }) public modalContent: TemplateRef<any>;
  @ViewChild('ModelOpenTem', { static: true }) public modalContentTem: TemplateRef<any>;
  @ViewChild('ModalContentpayment', { static: true }) public modalContentpayment: TemplateRef<any>;
  @ViewChild('ModalContentPreAuth', { static: true }) public modalContentPreAuth: TemplateRef<any>;


  modalReference: any;

  tableData: Array<{
    ServiceGroup: string,
    DiscApplicable: boolean
    DiscOverride: string,
    CoPayApplicable: boolean,
    CopayOverride: string,
    Minimim: number,
    Maximum: number,
    AmountApplicable: boolean,
    AuthoAmount: string,
    PreAuthReq: boolean,
    PreAuthoDef: string,
    ConsolidateInfo: string
  }>;
  constructor(
    public common: CommonMethod,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      visitType: new FormControl(""),
      serviceGroup: new FormControl(""),
      minimum: new FormControl(""),
      maximum: new FormControl(""),
      authorizationAmount: new FormControl(""),
      consolidateInfo: new FormControl("")
    })
    this.tableData = [
      {
        ServiceGroup: 'Laboratory',
        DiscApplicable: true,
        DiscOverride: "",
        CoPayApplicable: true,
        CopayOverride: "",
        Minimim: 10,
        Maximum: 20,
        AmountApplicable: true,
        AuthoAmount: "",
        PreAuthReq: true,
        PreAuthoDef: "",
        ConsolidateInfo: "xxxxxxxxxxxxxxx"
      },
      {
        ServiceGroup: 'Radiology',
        DiscApplicable: true,
        DiscOverride: "",
        CoPayApplicable: true,
        CopayOverride: "",
        Minimim: 12,
        Maximum: 22,
        AmountApplicable: true,
        AuthoAmount: "",
        PreAuthReq: true,
        PreAuthoDef: "",
        ConsolidateInfo: "xxxxxxxxxxxxxxxxxx"
      },
    ]

    this.TableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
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

  discountOverride() {
    this.modalReference = this.common.OpenNgbModal(this.modalContent, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  amountOverride() {
    this.modalReference = this.common.OpenNgbModal(this.modalContentTem, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  paymentOverride() {
    this.modalReference = this.common.OpenNgbModal(this.modalContentpayment, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  preAuthOverride() {
    this.modalReference = this.common.OpenNgbModal(this.modalContentPreAuth, false, true, null, 'lg', 'modal-fullscreen appointment-custom');
    this.modalReference.result.then(() => { }, (resolve) => {
    });
  }

  onClosePopUp() {
    this.modalReference.close();
  }
}
