import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService, PublicRestService } from "pck-api";
import { CommonDropdownModel } from "pck-general-components";
import { Subject } from "rxjs";

@Injectable()
export class PaymentService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
  ) {
    super(http);
  }

  setCurrencyIdOnPaymentSection = new Subject();
  setpatientPhoneNo = new Subject();

  getcurrencylist(): Promise<any[]> {
    let url =
      this.environmentData.commonServiceODataUrl +
      `/currencymasters?$select=displayName,id`;
    return super.GET<any[]>(url);
  }

  getbanklist(): Promise<any[]> {
    let url =
      this.environmentData.accountingserviceODataUrl +
      `/banks?$select=displayName,id,shortName`;
    return super.GET<any[]>(url);
  }

  getcardtypelist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/CardType`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getewallettypelist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/EWalletType`;
    return super.get<CommonDropdownModel[]>(url);
  }

  // getReferredByList(filter: string, selector: string, skipDeleted = true): Promise<any> {
  //     return super.FETCH_ODATA(this.environmentData.HrserviceODataUrl, "/employeemasters", filter, selector, skipDeleted);
  // }

  getReferredByList(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeewithprefix`;
    return super.get<CommonDropdownModel[]>(url);
  }

  geaccoutingList(type: string): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.Hrserviceurl +
      `/employeemasters/getemployeebytype?type=` +
      type;
    return super.get<CommonDropdownModel[]>(url);
  }

  getdiscounttypelist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/DiscountType`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getdiscountmethodlist(): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/DiscountMethod`;
    return super.get<CommonDropdownModel[]>(url);
  }

  getDepositPaymentDetails(
    patientId: string,
    appointmentId: string,
  ): Promise<any> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/deposit/getRemainingDepositAmount?patientId=` +
      patientId +
      `&appointmentId=` +
      appointmentId;
    return super.get<any>(url);
  }

  fetchEnumDepositType(enumType: string): Promise<any> {
    var url =
      this.environmentData.accountingserviceUrl +
      `/general/enumsbytype/` +
      enumType +
      ``;
    return super.get<any>(url);
  }

  getDiscountMasterList(visitTypeId: string): Promise<CommonDropdownModel[]> {
    let url =
      this.environmentData.accountingserviceUrl +
      `/discountMaster/getDiscountListByVisitType?visitTypeId=` +
      visitTypeId;
    return super.get<CommonDropdownModel[]>(url);
  }
}
