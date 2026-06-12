import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import { CommonDropdownModel, CustomFilterModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { LocationModel } from '../model/location-model';
import { from, Observable, of, Subject } from 'rxjs';
import { PaymentLogModel } from '../model/wallet-details-model';


@Injectable()
export class SharedService extends PublicRestService {
    facilityDepatSelect = new Subject();

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) public environmentData: EnvironmentService,
        public translationService: ResourceTranslationService
    ) {
        super(http);
    }

    getsubscriptionDetail(id: string): Promise<any> {
        let url = this.environmentData.businessAccountserviceUrl + `/BusinessAccount/${id}`;
        return super.get<any>(url);
    }
    getsubscriptionModule(id: string): Promise<any> {
        let url = this.environmentData.businessAccountserviceUrl + `/BusinessAccount/getmdoulelist?id=` + id;
        return super.get<any>(url);
    }

    getFacilityList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/facilities", filter, selector, skipDeleted);
    }

    getrolelists(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(this.environmentData.UserServiceUrl + `/users/getroles`);
    }

    getlocationList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted);
    }

    getSuperParentLocation(parentName: string, selectedId: string): Promise<LocationModel> {
        let url = `/locations/getsuperparent?parentName=` + parentName + `&selectedId=` + selectedId;
        return super.get<LocationModel>(url);
    }


    searchstaffcode(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = ""): Observable<any> {
        if (term === '') {
            return of([]);
        }

        var filterModel = new CustomFilterModel(responseField, true);
        filterModel.addItem(fieldName, fieldValue);
        let url = this.environmentData.Hrserviceurl + `/EmployeeMasters/basicinfo?filter=` + JSON.stringify(filterModel);
        return from(super.get<any>(url));
    }

    getStaffdetailCode(code: string): Promise<any> {
        let url = this.environmentData.Hrserviceurl + `/EmployeeMasters/getbyemployeecode?code=` + code + ``;
        return super.get<any>(url);
    }

    search(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = "",
        dobValue: any = ""): Observable<CommonDropdownModel[]> {
        if (term === '') {
            return of([]);
        }
        var filterModel = new CustomFilterModel(responseField, true);
        filterModel.addItem(fieldName, fieldValue);
        filterModel.addItem("code", term);
        filterModel.addItem("gender", "FEMALE");
        var mdob = new Date(dobValue).toDateString();
        let url = `/PatientRegistration/basicinfo?filter=` + JSON.stringify(filterModel) + `&motherdob=` + mdob;
        return from(super.get<CommonDropdownModel[]>(url));
    }

    getemployeestatus(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(`/commons/getemployeestatus`);
    }

    getEmployeeSpecialitys(filter: Filter, selectedId: string = ''): Promise<HttpResponse<any>> {
        let url = `/employeespecialitys?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    getfacilitylist(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/facilities", filter, selector, skipDeleted);
    }
    getDepartmentList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/departments", filter, selector, skipDeleted);
    }
    getClinicList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted);
    }

    getClinicRC(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.cpoeServiceODataUrl, "/resourcecalendars", filter, selector, skipDeleted);
    }

    getEmployeeData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.HrserviceODataUrl, "/employeemasters", filter, selector, skipDeleted);
    }

    getCenterList(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.softcathnicserviceUrl + `/CenterMaster/getcenter`;
        return super.get<CommonDropdownModel[]>(url);
    }

    getCountryList(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.softcathnicserviceUrl + `/CenterMaster/getcountrylist`;
        return super.get<CommonDropdownModel[]>(url);
    }

    getStateList(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.softcathnicserviceUrl + `/CenterMaster/getstatelist`;
        return super.get<CommonDropdownModel[]>(url);
    }

    getCityList(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.softcathnicserviceUrl + `/CenterMaster/getcitylist`;
        return super.get<CommonDropdownModel[]>(url);
    }

    public fetch_Enum(enumType: string): Promise<CommonDropdownModel[]> {
        let path = this.environmentData.commonServiceUrl + `/general/enumsbytype/${enumType}`;
        return super.GETWITHRESOLVER<CommonDropdownModel[], CommonDropdownModel[]>(path, (response) => {

            response.forEach(item => {
                item.displayName = this.translationService.translate("Enum.CommonModule." + item.id);
            });

            return response;
        });
    }

    getLocationListExpan(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted, expand);
    }

    getRegistrationType(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.patientServiceODataUrl, "/registrationtypes", filter, selector, skipDeleted, expand);
    }

    getDailyPatientCount(formDate: string, toDate: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.patientServiceUrl + `/patientregistration/getpatientsummary?formDate=` + formDate + `&toDate=` + toDate;
        return super.get<any>(url);
    }

    getDailyAppoinmentCount(formDate: string, toDate: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.cpoeServiceUrl + `/appointmentdetail/getappointmentsummary?formDate=` + formDate + `&toDate=` + toDate;
        return super.get<any>(url);
    }

    getDailyPatientConsultationCount(formDate: string, toDate: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.cpoeServiceUrl + `/patientconsultationsoapnotes/getpatientconsultationsummary?formDate=` + formDate + `&toDate=` + toDate;
        return super.get<any>(url);
    }

    getDailyUserCount(formDate: string, toDate: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.UserServiceUrl + `/users/getusersummary?formDate=` + formDate + `&toDate=` + toDate;
        return super.get<any>(url);
    }

    getDailyBillingCount(formDate: string, toDate: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.accountingserviceUrl + `/billingmain/getbillingsummary?formDate=` + formDate + `&toDate=` + toDate;
        return super.get<any>(url);
    }

    getDailyBusinessAccountCount(status: string, formDate: string, toDate: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.businessAccountserviceUrl + `/businessaccount/getaccountsummary?status=` + status + `&formDate=` + formDate + `&toDate=` + toDate;
        return super.get<any>(url);
    }

    getBussinessAcctountDetailsByTenantId(tenantId: string) {
        let url = this.environmentData.businessAccountserviceUrl + `/businessaccount/${tenantId}`;
        return super.get<any>(url);
    }

    getSmsByTenantId(formDate: string, toDate: string, type: string, isTenant: boolean = false) {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.notificationserviceUrl + `/notificationLog/getWalletSummary?formDate=` + formDate + `&toDate=` + toDate + `&type=` + type + `&isTenant=` + isTenant;
        return super.get<any>(url);
    }

    getSmsOrEmailOrWhatsappByTenantIdLicenseService(formDate: string, toDate: string, type: string, isTenant: string) {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.licenseServiceUrl + `/notificationLog/getWalletSummary?formDate=` + formDate + `&toDate=` + toDate + `&type=` + type + `&isTenant=` + isTenant;
        return super.get<any>(url);
    }

    getDailyPrescptionAsVisitEntryCountLicenseService(formDate: string, toDate: string, isTenant: string = ""): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.licenseServiceUrl + `/VisitEntry/getWalletSummary?formDate=` + formDate + `&toDate=` + toDate + `&isTenant=` + isTenant;
        return super.get<any>(url);
    }

    getDailyBillCountLicenseService(formDate: string, toDate: string, type: string, isTenant: string = ""): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.licenseServiceUrl + `/InvoiceMaster/getWalletSummary?formDate=` + formDate + `&toDate=` + toDate + `&type=` + type + `&isTenant=` + isTenant;
        return super.get<any>(url);
    }

    getDailyAvilableBalanceOrLastRecharge(isTenant: string, isLastRecharge: boolean = false): Promise<any> {
        let url = this.environmentData.notificationserviceUrl + `/notification/getAvailableBalance?id=` + isTenant + `&isLastRecharge=` + isLastRecharge;
        return super.get<any>(url);
    }

    getDailyLicenceSyncCount(formDate: string, toDate: string, isTenant: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.notificationserviceUrl + `/notification/getDailySummaryCount?fromDate=` + formDate + `&toDate=` + toDate + `&tenantId=` + isTenant;
        return super.get<any>(url);
    }

    getPaymentKey(type: string) {
        let url = this.environmentData.notificationserviceUrl + `/gatewaycred/getname?name=` + type;
        return super.get<any>(url);
    }

    addPaymentLog(entity: PaymentLogModel): Promise<any> {
        var path = this.environmentData.notificationserviceUrl + `/paymenttransactionlog`;
        return this.post(path, entity);
    }

    updatePaymentLog(entity: PaymentLogModel): Promise<void> {
        var path = this.environmentData.notificationserviceUrl + `/paymenttransactionlog/${entity.id}`;
        return this.put(path, entity);
    }

    getActiveTenantsCount(formDate: string, toDate: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.UserServiceUrl + `/users/getActiveTenantsCount?formDate=` + formDate + `&toDate=` + toDate;
        return super.get<any>(url);
    }

    getLoginUsersCount(formDate: string, toDate: string): Promise<any> {
        formDate = new Date(formDate).toDateString();
        toDate = new Date(toDate).toDateString();
        let url = this.environmentData.UserServiceUrl + `/users/getLoginUsersCount?formDate=` + formDate + `&toDate=` + toDate;
        return super.get<any>(url);
    }
}