import { Component, OnInit, Input, ViewChild } from "@angular/core";
import { Router, ActivatedRoute } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  InlineEditableTableComponent,
  MatSelectComponent,
  ResourceTranslationService,
} from "pck-general-components";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ServiceTariffModel } from "../../models/service-tariff-model";
import { ServicesService } from "../../services/services-service";
import { FacilityService } from '../../services/facility-service';
import { CurrencyMasterService } from '../../services/currency-master-service';
import { DatePipe } from '@angular/common';
import { SharedService } from '../../services/shared.service';
import Swal from 'sweetalert2';
import { DoctorwiseTarrifModel } from '../../models/doctor-wise-tarrif-model';
import { DoctorwiseTarrifService } from '../../services/doctor-wise-tarrif-service';
import { BedwiseTarrifModel } from '../../models/bed-wise-tarrif-model';
import { ServiceTariffByOrganisation } from '../../models/service-tariff-by-organisation';
import { ServiceTariffByOrganisationbedwise } from '../../models/service-tariff-by-organisationbedwise';
import { ServiceTariffBedwiseComponent } from './service-tariff-bedwise/service-tariff-bedwise.component';
import { ServiceTariffDoctorwiseComponent } from './service-tariff-doctorwise/service-tariff-doctorwise.component';
import { ServiceTariffOraganisationwiseComponent } from './service-tariff-oraganisationwise/service-tariff-oraganisationwise.component';
import { OrganisationBedwiseComponent } from './organisation-bedwise/organisation-bedwise.component';

@Component({
  selector: "cmn-service-tariffs-detail",
  templateUrl: "./service-tariffs-detail.component.html",
  styleUrls: ["./service-tariffs-detail.component.scss"],
})
export class ServiceTariffsDetailComponent implements OnInit {

  @ViewChild("TariffFacilityList", { static: true })
  private TariffFacilityListComponent: MatSelectComponent;
  @ViewChild("BaseCurrencyList", { static: true })
  private BaseCurrencyListComponent: MatSelectComponent;
  @ViewChild('DoctorWiseTarrifDetail', { static: true })
  public DoctorWiseTarrifDetail: InlineEditableTableComponent;
  @ViewChild('BedWiseTarrifDetail', { static: true })
  public BedWiseTarrifDetail: InlineEditableTableComponent;
  @ViewChild('OrganizationWiseTarrifDetail', { static: true })
  public OrganizationWiseTarrifDetail: InlineEditableTableComponent;
  @ViewChild('OrganizationBedWiseTarrifDetail', { static: true })
  public OrganizationBedWiseTarrifDetail: InlineEditableTableComponent;
  @Input() item: ServiceTariffModel;
  @Input() itemDoctor: DoctorwiseTarrifModel;
  @Input() TariffformGroup: FormGroup;
  @Input() submitted: boolean;
  TariffFacilityTypeData: CommonDropdownModel[] = [];
  BaseCurrencyTypeData: CommonDropdownModel[] = [];
  ServiceData: CommonDropdownModel[] = [];
  extPatientTariffdisabled: boolean = true;
  doctorWiseTarrifdisabled: boolean = true;
  bedWiseTarrifdisabled: boolean = true;
  organizationWiseTarrifdisabled: boolean = true;
  organizationBedWiseTarrifdisabled: boolean = true;


  associatedServicedisabled: boolean = true;
  public tarifStartDate: any = "";
  dateDate: string;
  datedisplay: string = "";
  @Input() validationmark: boolean = false;
  doctorData: CommonDropdownModel[] = [];
  bedData: CommonDropdownModel[] = [];
  OrganizationData: CommonDropdownModel[] = [];
  // OrgBedData: CommonDropdownModel[] = [];
  @Input() data: DoctorwiseTarrifModel[] = [];
  @Input() bedBindData: BedwiseTarrifModel[] = [];
  @Input() orgData: ServiceTariffByOrganisation[] = [];
  @Input() orgBedWiseData: ServiceTariffByOrganisationbedwise[] = [];
  showDoctorCreateButton: boolean = false;
  showBedWiseTarriffCreateButton: boolean = false;
  showOrganizationwiseCreateButton: boolean = false;
  showOrganizationbedwiseCreateButton: boolean = false;


  @ViewChild(ServiceTariffBedwiseComponent, { static: false }) serviceTariffBedWiseDetail: ServiceTariffBedwiseComponent;
  @ViewChild(ServiceTariffDoctorwiseComponent, { static: false }) serviceTariffDoctorwiseComponent: ServiceTariffDoctorwiseComponent;
  @ViewChild(ServiceTariffOraganisationwiseComponent, { static: false }) serviceTariffOraganisationwiseComponent: ServiceTariffOraganisationwiseComponent;
  @ViewChild(OrganisationBedwiseComponent, { static: false }) organisationBedwiseComponent: OrganisationBedwiseComponent;

  DoctorwiseTarrifModel = new FormGroup({
    doctorId: new FormControl(null),
    baseCurrencyId: new FormControl(null),
    tariffAmount: new FormControl(null)
  });


  is
  constructor(private router: Router,
    private route: ActivatedRoute,
    private facilityService: FacilityService,
    public servicesService: ServicesService,
    public translationService: ResourceTranslationService,
    private currencyMasterService: CurrencyMasterService,
    public datepipe: DatePipe,
    public common: CommonMethod,
    private sharedservice: SharedService,
    private doctorwiseTarrifService: DoctorwiseTarrifService) {
  }
  get f() {
    return this.TariffformGroup.controls;
  }
  startTarifHeader() {
    this.tarifStartDate = this.datepipe.transform(new Date(this.item.tariffStartDate), this.common.inputMomentDateFormat);
    console.log(this.tarifStartDate);
    console.log('dddd');
  }
  endTarifHeader() {
    //  this.tarifStartDate = this.datepipe.transform(new Date(this.item.tariffStartDate), this.common.datepipeFormat); + " To " + this.datepipe.transform(new Date(this.item.tariffEndDate), this.common.datepipeFormat);
    this.datedisplay = this.datepipe.transform(new Date(this.item.tariffStartDate), this.common.inputMomentDateFormat);
    this.datedisplay += " To ";
    this.datedisplay += this.datepipe.transform(new Date(this.item.tariffEndDate), this.common.inputMomentDateFormat);
    this.tarifStartDate = this.datedisplay;
    //// this.tarifStartDate = new Date(this.item.tariffStartDate).toLocaleString + " To " + new Date(this.item.tariffEndDate);
  }
  ngOnInit() {
    //this.bindcompo();
    //this.bindcompo1();
    //this.bindcompo2();
    //this.bindcompo3();
    this.fetchfacility();
    if (this.item.tariffFacilityId)
      this.getBaseCurrency(this.item.tariffFacilityId);

    if(this.item.tariffStartDate && this.item.tariffEndDate != null || undefined) {
      this.startTarifHeader();
      this.endTarifHeader();
    }
    if(!this.item.tariffFacilityId) {
      this.item.tariffFacilityId = "00000000-0000-0000-0000-000000000000";
    }

    this.extPatientTariffdisabled = this.item.isDeffForExtPatient;
    this.doctorWiseTarrifdisabled = this.item.isDoctorWiseTariff;
    this.bedWiseTarrifdisabled = this.item.isBedWiseTariff;

    this.organizationWiseTarrifdisabled = this.item.isOrganizationWishTariff;
    this.organizationBedWiseTarrifdisabled = this.item.isOrganizationBedWishTariff;

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
      }
    });


    this.currencyMasterService.fetchOdata("", "").then((response: any) => {
      this.BaseCurrencyTypeData = response.value;
      this.BaseCurrencyListComponent.setDataSource(response.value);
    });



    this.sharedservice.getOrganizationList("", "").then((response: any) => {
      this.OrganizationData = response.value;
    });
    this.servicesService.fetchOdata("", "").then((response: any) => {
      this.ServiceData = response.value;
    });
    this.sharedservice.getdoctor().then((response) => {
      this.doctorData = response;
      //this.referredByData = this.referredByData.concat(this.referredToData);
    });
    this.sharedservice.getBedList("isPatientsFinancialBillingClass eq true", "", false, "").then((response) => {
      this.bedData = response.value;
    });

    this.ConditionalValidation();
    // this.fetchData();
  }
  ConditionalValidation() {
    if(this.extPatientTariffdisabled) {
      //disabled
      this.TariffformGroup.get("ExtPatientTariff").setValidators([Validators.required,]);
    }
    else {
      //enabled
      this.TariffformGroup.get("ExtPatientTariff").clearValidators();
      // this.TariffformGroup.controls["ExtPatientTariff"].setValue(0);
    }
    this.TariffformGroup.get("ExtPatientTariff").updateValueAndValidity();
    this.TariffformGroup.updateValueAndValidity();
  }

  public fetchData() {
    /*this.DoctorWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.itemDoctor);
      })
    );*/

  }

  public fetchOrganisationData() {
    this.OrganizationWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.orgData);
      })
    );

  }

  public fetchbedData() {
    /*this.BedWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.bedBindData);
      })
    );*/
    //this.serviceTariffBedWiseDetail.fetchbedData();
  }

  public fetchOrganisationBedData() {
    this.OrganizationBedWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.orgBedWiseData);
      })
    );

  }


  /*public bindcompo() {
    this.DoctorWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.data);
      })
    );
    this.DoctorWiseTarrifDetail.validateRow = ((row: DoctorwiseTarrifModel) => {
      var existingType = this.DoctorWiseTarrifDetail.dataSource.data.filter((x) => x.doctorId === row.doctorId);
      if(existingType.length > 1) {
        return this.translationService.translate("PatientOrder.OrderItemAddedValidation");
      }
      if(row.doctorId == "00000000-0000-0000-0000-000000000000" || row.doctorId == null) {
        return this.translationService.translate("PatientOrder.DoctorNameValidation");
      }
    });
    this.DoctorWiseTarrifDetail.refresh();
  }
  public bindcompo1() {
    this.BedWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.bedData);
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
  public bindcompo2() {
    this.OrganizationWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.orgData);
      })
    );
    this.OrganizationWiseTarrifDetail.validateRow = ((row: ServiceTariffByOrganisation) => {
      var existingType2 = this.OrganizationWiseTarrifDetail.dataSource.data.filter((x) => x.organisationId === row.organisationId);
      if(existingType2.length > 1) {
        return this.translationService.translate("PatientOrder.OrderItemAddedValidation");
      }
      if(row.organisationId == "00000000-0000-0000-0000-000000000000" || row.organisationId == null) {
        return this.translationService.translate("PatientOrder.DoctorNameValidation");
      }
    });
    this.OrganizationWiseTarrifDetail.refresh();
  }
  public bindcompo3() {
    this.OrganizationBedWiseTarrifDetail.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.orgBedWiseData);
      })
    );
    this.OrganizationBedWiseTarrifDetail.validateRow = ((row: ServiceTariffByOrganisationbedwise) => {
      var existingType3 = this.OrganizationBedWiseTarrifDetail.dataSource.data.filter((x) => x.organisationId === row.organisationId && x.bedId === row.bedId);
      if(existingType3.length > 1) {
        return this.translationService.translate("PatientOrder.OrderItemAddedValidation");
      }
      if(row.organisationId == "00000000-0000-0000-0000-000000000000" || row.organisationId == null || row.bedId == "00000000-0000-0000-0000-000000000000" || row.bedId == null) {
        return this.translationService.translate("PatientOrder.DoctorNameValidation");
      }
    });
    this.OrganizationBedWiseTarrifDetail.refresh();
  }*/
  isDeffForExtPatientChanged(field) {
    if(field == "isDeffForExtPatient") {
      this.item.isDeffForExtPatient = !this.item.isDeffForExtPatient;
      this.extPatientTariffdisabled = !this.item.isDeffForExtPatient;
      this.ConditionalValidation();
      if(this.extPatientTariffdisabled) {
        this.item.extPatientTariff = 0;
        this.TariffformGroup.controls["ExtPatientTariff"].setValue(0);
        this.TariffformGroup.updateValueAndValidity();
      }
    }
  }
  isFinancialTariffChanged(item, field) {
    if(field == "isFinancialTariff") {
      this.item.isFinancialTariff = !item.isFinancialTariff;
      this.associatedServicedisabled = !item.isFinancialTariff;
    }
  }
  isOrgTariffChanged(item, field) {
    if(field == "isOrgTariff") {
      this.item.isOrgTariff = !item.isOrgTariff;
      this.associatedServicedisabled = !item.isOrgTariff;
    }
  }
  isOrgFinTariffChanged(item, field) {
    if(field == "isOrgFinTariff") {
      this.item.isOrgFinTariff = !item.isOrgFinTariff;
      this.associatedServicedisabled = !item.isOrgFinTariff;
    }
  }
  isSurgeonTariffChanged(item, field) {
    if(field == "isSurgeonTariff") {
      this.item.isSurgeonTariff = !item.isSurgeonTariff;
      this.associatedServicedisabled = !item.isSurgeonTariff;
    }
  }
  onStatusChange(item) {
    this.item.checked = !item.checked;
  }
  onbaseCurrencyIdSelection(event) {
    this.item.baseCurrencyId = event;
  }
  onTextValueChange(field) {
    if(field.text == "standardTariff") {
      this.item[field.text] = field.value != "" ? field.value : 0;
      this.TariffformGroup.markAllAsTouched();
      if ((((this.item.tariffFacilityId && this.item.tariffFacilityId == "00000000-0000-0000-0000-000000000000")) || (!this.item.tariffFacilityId)) && (Number(field.value) > 0)) {
        this.item.baseCurrencyId = "00000000-0000-0000-0000-000000000000";
        this.TariffformGroup.controls["TariffFacilityId"].setErrors({ 'required': true });
        this.TariffformGroup.controls["BaseCurrencyId"].setErrors({ 'required': true });
        this.TariffformGroup.updateValueAndValidity();
        this.TariffformGroup.markAllAsTouched();
        return;
      } else {
        this.TariffformGroup.controls["TariffFacilityId"].setErrors(null);
        this.TariffformGroup.controls["BaseCurrencyId"].setErrors(null);
        this.TariffformGroup.updateValueAndValidity();
        this.TariffformGroup.markAllAsTouched();
        return;
      }
    }
    if(field.text == "standardTariff" && this.validationmark) {
      if(field.value && field.value <= 0) {
        this.TariffformGroup.controls["StandardTariff"].setErrors({ 'CustomError': true });
      } else if(field.value) {
        this.item.standardTariff = field.value;
        this.TariffformGroup.controls["StandardTariff"].setErrors(null);
      }
      this.TariffformGroup.updateValueAndValidity();
    } else {
      this.item[field.text] = field.value;
    }
    //this.onValidation(field);
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.TariffformGroup.markAllAsTouched();
  }
  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  ontariffFacilityIdSelection(event) {
    this.item.tariffFacilityId = event;
    this.item.baseCurrencyId = "00000000-0000-0000-0000-000000000000";
    if (((event && event == "00000000-0000-0000-0000-000000000000") || !event) && (this.item.standardTariff > 0)) {
      this.TariffformGroup.controls["TariffFacilityId"].setErrors({ 'required': true });
      this.TariffformGroup.controls["BaseCurrencyId"].setErrors({ 'required': true });
      this.TariffformGroup.updateValueAndValidity();
      this.TariffformGroup.markAllAsTouched();
    }
    if (this.item.tariffFacilityId)
      this.getBaseCurrency(this.item.tariffFacilityId);

  }

  getBaseCurrency(tariffFacilityId) {
    this.sharedservice.getFacilityList("id eq " + tariffFacilityId, "displayName,id,name,baseCurrencyid").then((response: any) => {
      if(this.BaseCurrencyTypeData && response.value[0]) {
        var getCurrency = this.BaseCurrencyTypeData.find(x => x.id === response.value[0].basecurrencyid);
        if(getCurrency) {
          this.item.baseCurrencyId = getCurrency.id;
        }
      }
    });
  }

  IsValidDate(inputDate, fcName) {
    var date = Date.parse(inputDate);

    if (isNaN(date)) {
      this.TariffformGroup.controls[fcName].setErrors({ 'incorrect': true });
    } else {
      if ((new Date(inputDate).getFullYear().toString().length != 4)) {
        this.TariffformGroup.controls[fcName].setErrors({ 'incorrect': true });
      } else {
        this.TariffformGroup.controls[fcName].setErrors(null);

      }
    }
  }

  focusOutFunction(event, fcName) {
    if(event.target.value.length > 0) {
      this.IsValidDate(event.target.value, fcName);
    }
  }
  onReset() {
  }
  onBackClick() {
    this.backToList();
  }
  private backToList() {
    this.router.navigate(["generalmaster/service-tariffs"]);
  }

  onDateChange(datevalue, fieldName) {
    if(fieldName === 'TariffEndDate') {
      this.item.tariffEndDate = datevalue;
      this.endTarifHeader();
    }
    else if(fieldName === 'TariffStartDate') {
      this.item.tariffStartDate = datevalue;
      this.startTarifHeader()

    }
  }

  public getData() {
    return this.serviceTariffDoctorwiseComponent.getData()
  }

  public getBedData() {
    return this.serviceTariffBedWiseDetail.getBedData()
  }

  public getOrgData() {
    return this.serviceTariffOraganisationwiseComponent.getOrgData();
  }

  public getOrgBedData() {
    return this.organisationBedwiseComponent.getOrgBedData();
  }

  public setData(data) {
    this.serviceTariffDoctorwiseComponent.setData(data)
    if(data.length) {
      this.showDoctorCreateButton = true;
    }
  }

  public setBedData(data) {
    if(data.length) {
      this.bedWiseTarrifdisabled = true;
      this.showBedWiseTarriffCreateButton = true;
    }
    this.serviceTariffBedWiseDetail.setBedDataInfo(data);
  }

  public setOrgData(data) {
    this.serviceTariffOraganisationwiseComponent.setOrgData(data);
    if(data.length) {
      this.bedWiseTarrifdisabled = true;
      this.showOrganizationwiseCreateButton = true;
    }
  }

  public setOrgBedData(data) {
    this.organisationBedwiseComponent.setOrgBedData(data);
    if(data.length) {
      this.showOrganizationbedwiseCreateButton = true;
    }
  }


  public additem() {
    let item = new DoctorwiseTarrifModel();
    item.doctorId = undefined;
    item.baseCurrencyId = this.item.baseCurrencyId;
    item.tariffAmount = item.tariffAmount;
    this.DoctorWiseTarrifDetail.addItem(item);
  }

  public addBedWiseTarrifitem() {
    let item = new BedwiseTarrifModel();
    item.bedId = undefined;
    item.tariffAmount = item.tariffAmount;
    this.BedWiseTarrifDetail.addItem(item);
  }

  public addOrganizationwiseitem() {
    let item = new ServiceTariffByOrganisation();
    item.organisationId = undefined;
    item.tariffAmount = item.tariffAmount;
    this.OrganizationWiseTarrifDetail.addItem(item);
  }
  public addOrganizationBedwiseitem() {
    let item = new ServiceTariffByOrganisationbedwise();
    item.organisationId = undefined;
    item.bedId = undefined;
    item.tariffAmount = item.tariffAmount;
    this.OrganizationBedWiseTarrifDetail.addItem(item);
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



  getOrgName(id: string) {
    if (this.OrganizationData == undefined || this.OrganizationData == null || this.OrganizationData.length <= 0) { return ""; }
    return this.OrganizationData.find(x => x.id === id) ? this.OrganizationData.find(x => x.id === id).displayName : "";
  }

  getbaseCurrencyName(id: string) {
    // if(id) {
    //   return this.BaseCurrencyTypeData.find(x => x.id === id).displayName;
    // }

    if (this.BaseCurrencyTypeData == undefined || this.BaseCurrencyTypeData == null || this.BaseCurrencyTypeData.length <= 0) { return ""; }
    return this.BaseCurrencyTypeData.find(x => x.id === id) ? this.BaseCurrencyTypeData.find(x => x.id === id).displayName : "";
  }

  isDoctorWiseTarrifChanged(field) {
    if(field == "isDoctorWiseTariff") {
      console.log(this.item)
      this.item.isDoctorWiseTariff = !this.item.isDoctorWiseTariff;
      this.doctorWiseTarrifdisabled = !this.item.isDoctorWiseTariff;
      if(this.doctorWiseTarrifdisabled) {
        this.showDoctorCreateButton = false;
      }
      else {
        this.showDoctorCreateButton = true;
      }
    }
  }

  isBedWiseTarrifChanged(field) {
    if(field == "isBedWiseTariff") {
      this.item.isBedWiseTariff = !this.item.isBedWiseTariff;
      this.bedWiseTarrifdisabled = !this.item.isBedWiseTariff;
      if(this.bedWiseTarrifdisabled) {
        this.showBedWiseTarriffCreateButton = false;
      }
      else {
        this.showBedWiseTarriffCreateButton = true;
      }
    }
  }


  isOrganizationWiseTarrifChanged(field) {
    if(field == "isOrganizationWishTariff") {
      this.item.isOrganizationWishTariff = !this.item.isOrganizationWishTariff;
      if(this.item.isOrganizationWishTariff) {
        this.showOrganizationwiseCreateButton = true;
      }
      else {
        this.showOrganizationwiseCreateButton = false;
      }
    }
  }


  isOrganizationBedWiseTarrifChanged(field) {
    if(field == "isOrganizationBedWishTariff") {
      this.item.isOrganizationBedWishTariff = !this.item.isOrganizationBedWishTariff;
      if(this.item.isOrganizationBedWishTariff) {
        this.showOrganizationbedwiseCreateButton = true;
      }
      else {
        this.showOrganizationbedwiseCreateButton = false;
      }
    }
  }



  public getEditMode() {
    return this.DoctorWiseTarrifDetail.isEditMode();
  }
  public getEditMode1() {
    return this.OrganizationWiseTarrifDetail.isEditMode();
  }
  fetchfacility() {
    this.facilityService.fetchOdata("", "")
      .then((response: any) => {
        this.TariffFacilityListComponent.setDataSource(response.value);
        if(response.value.length == 1) {
          this.item.tariffFacilityId = response.value[0].id;
          this.getBaseCurrency(this.item.tariffFacilityId);
        }
      });
  }

}