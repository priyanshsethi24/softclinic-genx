import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, MatSelectComponent, ResourceTranslationService, TableComponent } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';
import { AgreementTariffsClaimPatternDetailsModel } from '../../../models/agreementtariffsclaimpatterndetails-model';
import { AgreementDetailsModel } from '../../../models/agreementdetails-model';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'acc-agreement-tariffs',
  templateUrl: './agreement-tariffs.component.html',
  styleUrls: ['./agreement-tariffs.component.scss']
})
export class AgreementTariffsComponent implements OnInit {

  faPlus = faPlus;
  @ViewChild("AgreementTariff", { static: true }) public AgreementTariffData: MatSelectComponent;
  @ViewChild("tableComponent", { static: true }) public tableComponent: InlineEditableTableComponent;

  @Input() item: AgreementTariffsClaimPatternDetailsModel[];
  @Input() contractMap: boolean;
  tariffItem: AgreementTariffsClaimPatternDetailsModel;

  modificationType: CommonDropdownModel[] = [];
  tariffHeader: CommonDropdownModel[] = [];
  orgRatePlan: CommonDropdownModel[] = [];
  applicableVisitType: CommonDropdownModel[] = [];
  preauthVisitType: CommonDropdownModel[] = [];
  preauthSubmissionFormat: CommonDropdownModel[] = [];
  claimSubmissionFormat: CommonDropdownModel[] = [];

  IsVisibleFacility: boolean = true;
  IsVisibleOrganisation: boolean = false;
  isServiceOrderWithInvoice: boolean = true;
  HeaderName: string;
  formGroup: FormGroup;
  dataSource: Array<{ id: number, data: string }>;
  customLargeWidth = '650px';
  modalReference: any;

  constructor(public common: CommonMethod,
    private router: Router,
    public sharedservice: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    public commonmethod: CommonMethod) { }

  ngOnInit(): void {

    this.sharedservice.getdiscountmethodlist().then((response) => {
      this.modificationType = response
    })

    this.sharedservice.getbaseRateplan("", "").then((response) => {
      this.tariffHeader = response.value
    })

    this.sharedservice.getRatePlans("", "").then((response) => {
      this.orgRatePlan = response.value
    })

    this.sharedservice.getApplicableVisitType("", "").then((response) => {
      this.applicableVisitType = response.value
    })

    this.sharedservice.getPreAuthSubmissionFormat().then((response) => {
      this.preauthSubmissionFormat = response
    })

    this.sharedservice.getClaimSubmissionFormat().then((response) => {
      this.claimSubmissionFormat = response
    })

    if(this.item[0] != null) {
      this.tariffItem = this.item[0]
    }
    else {
      this.tariffItem = new AgreementTariffsClaimPatternDetailsModel();
    }

    this.formGroup = new FormGroup({
      Organisation: new FormControl(""),
      Tariffs: new FormControl(""),
      Percentage: new FormControl(""),
      Value: new FormControl(""),
      RatePlan: new FormControl(""),
      AddOn: new FormControl(""),
      VisitType: new FormControl(""),
      Format: new FormControl(""),
      ClaimFormat: new FormControl(""),
      Preauthorization: new FormControl(""),
      Entries: new FormControl(""),
      checkDaignosis: new FormControl(""),
      checkServices: new FormControl(""),
      checkItems: new FormControl("")
    });

    this.ConditionalValidation();

    this.getTableData();
    // this.tableComponent.bind(() =>
    //   new Promise((resolve, reject) => {
    //     resolve(this.dataSource);
    //   })
    // );

  }

  getTableData() {
    this.dataSource = [
      { id: 1, data: 'Diagnosis' },
      { id: 2, data: 'Services' },
      { id: 3, data: 'Item(Drugs/ IV Fluids/ Consumables)' }
    ]
  }

  ConditionalValidation() {
    if(this.tariffItem.orgTariffType == 'Facility') {
      this.formGroup.get('RatePlan').setValue("");
      this.formGroup.get('RatePlan').disable();
      this.formGroup.get("Percentage").enable();
      this.formGroup.get("Value").enable();
      if(this.tariffItem.fcltyStdTariffRevisionFlag) {
        this.formGroup.get("Tariffs").enable();
        this.formGroup.get("Tariffs").setValidators(Validators.required)
      }
      else {
        this.formGroup.get("Tariffs").setValue("");
        this.formGroup.get("Tariffs").disable();
      }

      this.formGroup.get("Percentage").setValidators(Validators.required)
      this.formGroup.get("Value").setValidators(Validators.required)
    }
    else if(this.tariffItem.orgTariffType == 'Organisation') {
      this.formGroup.get('RatePlan').enable();
      this.formGroup.get('RatePlan').setValidators(Validators.required)
      this.formGroup.get("Tariffs").setValue("");
      this.formGroup.get("Value").setValue("");
      this.formGroup.get("Percentage").setValue("");
      this.formGroup.get("Tariffs").disable();
      this.formGroup.get("Percentage").disable();
      this.formGroup.get("Value").disable();
    }
    this.formGroup.get('RatePlan').updateValueAndValidity();
    this.formGroup.get('Tariffs').updateValueAndValidity();
    this.formGroup.get('Percentage').updateValueAndValidity();
    this.formGroup.get('Value').updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }

  radioChange(val) {
    if(val == 'Facility') {
      this.tariffItem.orgTariffType = val
    }
    else if(val == 'Organisation') {
      this.tariffItem.orgTariffType = val
    }
    else if(val == 'Discount') {
      this.tariffItem.stdTariffModificationPattern = val
    }
    else if(val == 'AddOn') {
      this.tariffItem.stdTariffModificationPattern = val
    }
    else if(val == 'Selling Price') {
      this.formGroup.get('AddOn').disable()
      this.tariffItem.itemDispenceFlag = val
    }
    else if(val == 'MRP') {
      this.formGroup.get('AddOn').disable()
      this.tariffItem.itemDispenceFlag = val
    }
    else if(val == 'Cost Price') {
      this.formGroup.get('AddOn').enable()
      this.tariffItem.itemDispenceFlag = val
    }
    else if(val == 'Gross Amount') {
      this.tariffItem.approvalLimitValidOn = val
    }
    else if(val == 'Net Amount') {
      this.tariffItem.approvalLimitValidOn = val
    }
    else if(val == 'Invoice') {
      this.tariffItem.paymentReimburseOn = val
    }
    else if(val == 'Statement') {
      this.tariffItem.paymentReimburseOn = val
    }
    this.ConditionalValidation();
  }

  onCheckboxValueChange(item, fieldvalue) {
    if(fieldvalue == 'facilityStdTariffs') {
      this.tariffItem.fcltyStdTariffRevisionFlag = !item.fcltyStdTariffRevisionFlag
    }
    if(fieldvalue == 'items') {
      this.tariffItem.itemDispenceApplicableFlag = !item.itemDispenceApplicableFlag
    }
    if(fieldvalue == 'preAuth') {
      this.tariffItem.preAuthRequired = !item.preAuthRequired
    }
    this.ConditionalValidation();
  }

  onTextValueChange(field) {
    this.tariffItem[field.text] = field.value;
  }

  onSelectionChange(id, fieldvalue) {
    if(fieldvalue == 'tariffHeader') {
      this.tariffItem.serviceTariffHeaderId = id
    }
    if(fieldvalue == 'modType') {
      this.tariffItem.stdTariffModificationType = id
    }
    if(fieldvalue == 'orgRatePlan') {
      this.tariffItem.organisationRatePlanId = id
    }
    if(fieldvalue == 'appVisitType') {
      this.tariffItem.applicableVisitTypes = id
    }
    if(fieldvalue == 'preAuthFormat') {
      this.tariffItem.preAuthSubmissionFormat = id
    }
    if(fieldvalue == 'claimFormat') {
      this.tariffItem.claimSubmissionFormat = id
    }
    if(fieldvalue == 'preAuthVisitType') {
      this.tariffItem.preAuthApplicableVisits = id
    }

  }

  viewServiceTariffs() {
    this.router.navigate(["accounts/organisationlist/rate-plan"]);
  }

  viewRatePlan() {
    this.router.navigate(["accounts/organisationlist/standard-tariffs"]);
  }

  contractMapping(content) {
    // this.router.navigate(["accounts/organisationlist/contract-mapping"]);
    this.modalReference = this.commonmethod.OpenNgbModal(content, false, true, null, "xl", "");
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  onCancel(val) {
    this.modalService.dismissAll();
  }

}
