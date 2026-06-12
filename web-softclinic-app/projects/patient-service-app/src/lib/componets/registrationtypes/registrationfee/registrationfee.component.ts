import { Component, ViewChild, OnInit, Input } from "@angular/core";
import { Filter, InlineEditableTableComponent, CommonDropdownModel, ResourceTranslationService, CommonMethod } from 'pck-general-components';
import { PatientregistrationfeedetailModel } from '../../../models/patientregistrationfeedetail-model';
import { RegistrationtypeService } from '../../../services/registrationtype-service';
import { PatientregistrationfeeModel } from '../../../models/patientregistrationfee-model';
import { PatientregistrationrenewaldetailModel } from '../../../models/patientregistrationrenewaldetail-model';
import { PatientregistrationreprintdetailModel } from '../../../models/patientregistrationreprintdetail-model';
import { SharedService } from '../../../services/shared.service';


@Component({
  selector: 'psa-registrationfee',
  templateUrl: './registrationfee.component.html',
  styleUrls: ['./registrationfee.component.scss']
})
export class RegistrationfeeComponent implements OnInit {

  @Input() Feedata: PatientregistrationfeedetailModel[] = [];
  @Input() Renewaldata: PatientregistrationrenewaldetailModel[] = [];
  @Input() Reprintdata: PatientregistrationreprintdetailModel[] = [];

  @Input() masterdata: PatientregistrationfeeModel = new PatientregistrationfeeModel();
  @Input() submitted: boolean;

  @ViewChild('FeeTable', { static: true })
  public tableFeeComponent: InlineEditableTableComponent;

  @ViewChild('RenewalTable', { static: true })
  public tableRenewalComponent: InlineEditableTableComponent;

  @ViewChild('ReprintTable', { static: true })
  public tableReprintComponent: InlineEditableTableComponent;

  item: PatientregistrationfeeModel = new PatientregistrationfeeModel();
  serviceFeeData: CommonDropdownModel[] = [];

  constructor(
    private RegistrationtypeService: RegistrationtypeService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    this.bindserviceFeeList();
    this.fetchData();
    this.item = this.masterdata;
  }

  public fetchData() {
    this.tableFeeComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.Feedata);
      })
    );
    this.tableRenewalComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.Renewaldata);
      })
    );
    this.tableReprintComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.Reprintdata);
      })
    );
  }
  private bindserviceFeeList() {
    this.sharedService.getServicelist("type eq 'service' and ServiceTypeId eq 8dcaa3dc-de93-4e1c-a780-1bd1ad387fbb", "serviceSynonymName,id,name,displayName").then((response: any) => {
      response.value.forEach(element => {
        element.name = element.serviceSynonymName;
        element.displayName = element.serviceSynonymName;
      });
      this.serviceFeeData = response.value;
      console.log(this.serviceFeeData);
    });
  }
  public getFeeData() {
    const data = this.tableFeeComponent.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }
  public getRenewalData() {
    const data = this.tableRenewalComponent.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }
  public getReprintData() {
    const data = this.tableReprintComponent.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }
  getServiceFeeName(id: string) {
    // return this.serviceFeeData.find(x => x.id === id).displayName;
    return this.serviceFeeData.find(x => x.id === id) ? this.serviceFeeData.find(x => x.id === id).displayName : "";

  }
  onRegistrationFeesChange(item) {
    this.item.regFeesDiffForRegtype = !item.regFeesDiffForRegtype;
  }
  onRegistrationRenewalChange(item) {
    this.item.renewalFeesDiffForRegtype = !item.renewalFeesDiffForRegtype;
  }
  onRegistrationRePrintChange(item) {
    this.item.cardReprintFeesDiffForRegtype = !item.cardReprintFeesDiffForRegtype;
  }
  public addFeeitem() {
    let item1 = new PatientregistrationfeedetailModel;
    item1.registrationtype = "CardRegistration";
    item1.id = undefined;
    item1.serviceId = undefined;
    this.tableFeeComponent.addItem(item1);
  }
  public addRenewalitem() {
    let item1 = new PatientregistrationrenewaldetailModel;
    item1.registrationtype = "Cardrenewal";
    item1.id = undefined;
    item1.serviceId = undefined;
    this.tableRenewalComponent.addItem(item1);
  }
  public addReprintitem() {
    let item1 = new PatientregistrationreprintdetailModel;
    item1.registrationtype = "CardReprint";
    item1.id = undefined;
    item1.serviceId = undefined;
    this.tableReprintComponent.addItem(item1);
  }
}
