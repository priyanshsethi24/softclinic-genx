import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import { CommonDropdownModel, CustomFilterModel, Filter, QrCodeViewerModel } from 'pck-general-components';
import { IPSettingModel } from '../models/ipsetting-model';
import { from, Observable, of } from 'rxjs';
import { CommunicationSetting } from '../models/communicationsetting-model';

@Injectable()
export class SharedService extends PublicRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) public environmentData: EnvironmentService
    ) {
        super(http);
    }

    searchPackageServices(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = "",
        serviceTypeId: string = "ee83ba32-72f5-4a75-a0e6-0d842161c54e"): Observable<CommonDropdownModel[]> {
        if (term === '') {
            return of([]);
        }

        var filterModel = new CustomFilterModel(responseField, false);
        filterModel.addItem(fieldName, fieldValue);
        filterModel.addItem("name", term);
        filterModel.addItem("servicetypeid", serviceTypeId);

        let url = this.environmentData.commonServiceUrl + `/services/basicinfo?filter=` + JSON.stringify(filterModel);

        return from(super.get<CommonDropdownModel[]>(url));
    }

    search(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = ""): Observable<CommonDropdownModel[]> {
        if (term === '') {
            return of([]);
        }

        var filterModel = new CustomFilterModel(responseField, false);
        filterModel.addItem(fieldName, fieldValue);
        filterModel.addItem("name", term);

        let url = this.environmentData.commonServiceUrl + `/services/basicinfo?filter=` + JSON.stringify(filterModel);

        return from(super.get<CommonDropdownModel[]>(url));
    }

    fetch_Enum_From_PatientService(enumType: string): Promise<any> {
        var url = this.environmentData.patientServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }
    fetch_Enum_From_CPOEService(enumType: string): Promise<any> {
        var url = this.environmentData.cpoeServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getpatientreglist(): Promise<CommonDropdownModel[]> {
        var url =
            this.environmentData.patientServiceUrl +
            `/PatientRegistration/getpatientreg/`;
        return super.get<CommonDropdownModel[]>(url);
    }
    getdoctorlist(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(`/appointments/getdoctor`);
    }

    getdoctor(): Promise<any> {
        let url = this.environmentData.Hrserviceurl + `/employeemasters/getemployeebytype?type=DOCTOR`;
        return super.get<any>(url);
    }

    getdesigationList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.HrserviceODataUrl, "/employeeDesignations", filter, selector, skipDeleted);
    }
    fetch_Enum_From_HrService(enumType: string): Promise<any> {
        var url = this.environmentData.Hrserviceurl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getHeadList(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.Hrserviceurl + `/employeemasters/getheademployee`;
        return super.get<CommonDropdownModel[]>(url);
    }
    getprefix(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.patientServiceODataUrl, "/patientprefixs", filter, selector, skipDeleted);
    }

    resetTenantData(): Promise<void[]> {
        let url = this.environmentData.importserviceUrl + `/generalimport/resettenantdata`;
        return super.get<void[]>(url);
    }

    getFacilityList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/facilities", filter, selector, skipDeleted);
    }
    getBaseCurrencyList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/currencymasters", filter, selector, skipDeleted);
    }
    getservicetarrif(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/servicetariffs", filter, selector, skipDeleted);
    }
    getCityList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/cities", filter, selector, skipDeleted);
    }
    fetch_Enum_From_Language(enumType: string): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }
    fetch_Enum_Time(enumType: string): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }
    fetch_Enum_Date(enumType: string): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getFacilitySelection(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/generalapplicationconfigurations", filter, selector, skipDeleted);
    }

    getEncodeDatareportdata(moduleId: string, reportId: string, tenantId: string, isdecrpy: string): Promise<QrCodeViewerModel> {
        var url = this.environmentData.commonServiceUrl + `/QRcodeViewer/getqrcodeviewer/?modulename=`
            + moduleId +
            `&uniquerecordid=` + reportId +
            `&tenantid=` + tenantId +
            `&decryptdata=` + isdecrpy;
        return super.get<QrCodeViewerModel>(url);
    }

    fetch_Enum_language(enumType: string): Promise<any> {
        var url = this.environmentData.patientServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    fetch_Enum_dischargeType(enumType: string): Promise<any> {
        var url = this.environmentData.ipdServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getGeneralApplication(filter: Filter, selectedId: string = ''): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/generalApplicationconfiguration?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    getUserPreference(userid: string): Promise<any> {
        var url = this.environmentData.UserServiceUrl + `/userpreferences/findbymodname?id=` + userid;
        return super.get<any>(url);
    }

    getservicesGroup(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/services", filter, selector, skipDeleted);
    }

    getApplicableVisitType(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/applicablevisittypemasters", filter, selector, skipDeleted);
    }

    ipCreate(entity: IPSettingModel): Promise<void> {
        let url = this.environmentData.UserServiceUrl + `/useriprestriction/`;
        return super.post(url, entity);
    }

    ipUpdate(entity: IPSettingModel): Promise<void> {
        let url = this.environmentData.UserServiceUrl + `/useriprestriction/${entity.id}`;
        return super.put(url, entity);
    }

    ipGetList(): Promise<IPSettingModel> {
        let url = this.environmentData.UserServiceUrl + `/useriprestriction`;
        return super.get<IPSettingModel>(url);
    }

    getBedList(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.ipdServiceODataUrl, "/bedClass", filter, selector, skipDeleted, expand);
    }
    getOrganizationList(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.accountingserviceODataUrl, "/organizations", filter, selector, skipDeleted, expand);
    }
    getUOMList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, "/uommasters", filter, selector, skipDeleted);
    }

    getdiscountmethodlist(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.accountingserviceUrl + `/general/enumsbytype/DiscountMethod`;
        return super.get<CommonDropdownModel[]>(url);
    }

    fetch_Enum_From_InventoryService(enumType: string): Promise<any> {
        var url = this.environmentData.inventoryServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getDrugList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.InventoryServiceODataUrl, "/items", filter, selector, skipDeleted);
    }

    getParentLocation(id: string = ''): Promise<any> {
        let url = this.environmentData.commonServiceUrl + "/Locations/getbylocationtype?locationtype=" + id;
        return super.getResponse<any>(url);
    }

    fetchOdataLocation(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted, expand);
    }

    createCommunicationsetting(entity: CommunicationSetting): Promise<void> {
        var path = this.environmentData.notificationserviceUrl + `/communicationsetting/`;
        return this.post(path, entity);
    }

    updateCommunicationsetting(entity: CommunicationSetting): Promise<void> {
        var path = this.environmentData.notificationserviceUrl + `/communicationsetting/${entity.id}`;
        return this.put(path, entity);
    }

    getCommunicationdataBytenent(): Promise<Array<CommunicationSetting>> {
        var url = this.environmentData.notificationserviceUrl + `/communicationsetting/getcommunicationdataBytenent`;
        return this.get(url);
    }

    fetchItemTypeMasterOData(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(
            this.environmentData.InventoryServiceODataUrl,
            "/itemtypemaster",
            filter,
            selector,
            skipDeleted
        );
    }

    getBussinessAcctountDetailsByTenantId(tenantId: string) {
        let url = this.environmentData.businessAccountserviceUrl + `/businessaccount/${tenantId}`;
        return super.get<any>(url);
    }


    fetchOdata(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(
            this.environmentData.HrserviceODataUrl,
            "/employeemasters",
            filter,
            selector,
            skipDeleted
        );
    }

    fetchOrganizationOdata(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(this.environmentData.accountingserviceODataUrl,
            "/organizations", filter,
            selector,
            skipDeleted);
    }

    fetch_Enum_From_CommonService(enumType: string): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    getStoreList(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.FETCH_ODATA(
            this.environmentData.InventoryServiceODataUrl,
            "/storemasters",
            filter,
            selector,
            skipDeleted
        );
    }

    geteventList(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.FETCH_ODATA(
            this.environmentData.PharmacyServiceODataUrl,
            "/eventmasters",
            filter,
            selector,
            skipDeleted
        );
    }

    fetchPackageMasterOData(filter: string, selector: string, skipDeleted = true, expand?: string): Promise<any> {
        return super.fetch_Odata(this.environmentData.accountingserviceODataUrl, "/packageTypeMasters", filter, selector, skipDeleted, expand);
    }

    fetch_Enum_ReportName(enumType: string): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }

    ServiceGroupName(): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/Services/GetServiceGroup`;
        return super.get<any>(url);
    }

    getRatePlans(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(
            this.environmentData.accountingserviceODataUrl,
            "/organisationrateplans",
            filter,
            selector,
            skipDeleted
        );
    }

    BedclassOdata(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(
            this.environmentData.ipdServiceODataUrl,
            "/bedclass",
            filter,
            selector,
            skipDeleted
        );
    }

    getServiceTypeList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/servicetypemasters", filter, selector, skipDeleted);
    }

    getServiceByFilter(
        selectedFilter: string = "",
        filterValue: string
    ): Promise<any> {
        let url =
            this.environmentData.commonServiceUrl +
            `/services/servicefilter?selectedFilter=` +
            selectedFilter +
            `&filterValue=` +
            filterValue;
        return super.get<any>(url);
    }

    getOrganizationRatePlanById(id: string): Promise<any> {
        let url = this.environmentData.accountingserviceUrl + `/OrganisationRatePlan/${id}`;
        return super.get<any>(url);
    }

    fetchOdataCertificate(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(
            this.environmentData.commonServiceODataUrl,
            "/certificatetemplatemasterodatas",
            filter,
            selector,
            skipDeleted
        );
    }

    getPatientListDist(patientIds: string[]): Promise<any[]> {
        var url =
            this.environmentData.patientServiceUrl +
            "/PatientRegistration/getbulkpatientListData/";
        return super.post<any>(url, patientIds.toString());
    }

    getFacility(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/facilitys/${id}`;
        return super.get<any>(url);
    }

    getSystemSetting(userid: string): Promise<any> {
        var url =
            this.environmentData.UserServiceUrl +
            `/userpreferences/findbymodname?id=` +
            userid;
        return super.get<any>(url);
    }

    getVisitData(
        filter: string,
        selector: string,
        skipDeleted = true
    ): Promise<any> {
        return super.fetch_Odata(
            this.environmentData.cpoeServiceODataUrl,
            "/visitentries",
            filter,
            selector,
            skipDeleted
        );
    }


}