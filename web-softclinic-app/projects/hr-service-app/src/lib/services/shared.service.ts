import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import { CommonDropdownModel, CustomFilterModel, Filter } from 'pck-general-components';
import { from, Observable, of } from 'rxjs';

@Injectable()
export class SharedService extends PublicRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) public environmentData: EnvironmentService
    ) {
        super(http);
    }

    getPatientRegistrationCRNo(crNo: string): Promise<any> {
        var url = this.environmentData.patientServiceUrl + `/PatientRegistration/getbycrno?crno=` + crNo + ``;
        return super.get<any>(url);
    }

    fetctOdataPatientPrefix(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.patientServiceODataUrl, "/patientprefixs", filter, selector, skipDeleted);
    }

    fetch_Enum_From_CommonService(enumType: string): Promise<any> {
        var url = this.environmentData.commonServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }
    getMaritalStatus(): Promise<CommonDropdownModel[]> {
        var url = this.environmentData.commonServiceUrl + `/commons/getmaritalstatus`;
        return super.get<CommonDropdownModel[]>(url);
    }
    getBloodGroup(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/bloodcomponentmasters", filter, selector, skipDeleted);
    }
    fetctOdataCountryList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/countries", filter, selector, skipDeleted);
    }
    fetctOdataReligionListList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/religions", filter, selector, skipDeleted);
    }
    fetctOdataStateDataList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/states", filter, selector, skipDeleted);
    }
    fetctOdataCityList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/cities", filter, selector, skipDeleted);
    }
    fetctOdataRelationshipPrefixData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/relationships", filter, selector, skipDeleted);
    }

    fetctOdataspecialityData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/employeespecialities", filter, selector, skipDeleted);
    }
    fetctOdataKnownLanguageList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/knownlanguages", filter, selector, skipDeleted);
    }
    fetctOdataDistrictsList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/districts", filter, selector, skipDeleted);
    }

    fetctOdataGender(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.patientServiceODataUrl, "/genderlist", filter, selector, skipDeleted);
    }
    fetch_Enum_From_PatientService(enumType: string): Promise<any> {
        var url = this.environmentData.patientServiceUrl + `/general/enumsbytype/` + enumType + ``;
        return super.get<any>(url);
    }
    getPatPrefixListSingle(id: string): Promise<any> {
        let url = this.environmentData.patientServiceUrl + `/patientprefix/${id}`;
        return super.get<any>(url);
    }
    fetctOdataEmployeeCategoryList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.HrserviceODataUrl, "/employeecategories", filter, selector, skipDeleted);
    }

    searchPatientData(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = ""): Observable<CommonDropdownModel[]> {
        if (term === '') {
            return of([]);
        }

        var filterModel = new CustomFilterModel(responseField, true);
        filterModel.addItem(fieldName, fieldValue);
        filterModel.addItem("code", term);
        let url = this.environmentData.patientServiceUrl + `/PatientRegistration/basicinfo?filter=` + JSON.stringify(filterModel);

        return from(super.GET<CommonDropdownModel[]>(url));
    }

    fetchOdataFacilities(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/facilities", filter, selector, skipDeleted);
    }
    fetchOdataLocation(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/locations", filter, selector, skipDeleted);
    }
    fetchOdataDepartment(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/departments", filter, selector, skipDeleted);
    }
    fetchOdataClinic(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.cpoeServiceODataUrl, "/resourcecalendars", filter, selector, skipDeleted);

    }
    fetchOdataService(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/services", filter, selector, skipDeleted);
    }

    getrolelist(): Promise<CommonDropdownModel[]> {
        return super.get<CommonDropdownModel[]>(this.environmentData.UserServiceUrl + `/users/getroles`);
    }

    fetctOdataNationalityList(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/nationalitys", filter, selector, skipDeleted);
    }

    getUserPreference(userid: string): Promise<any> {
        var url = this.environmentData.UserServiceUrl + `/userpreferences/findbymodname?id=` + userid;
        return super.get<any>(url);
    }

    getGeneralApplication(filter: Filter, selectedId: string = ''): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/generalApplicationconfiguration?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }

    serviceSearchForIPD(term): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/services/getServiceSearchIPD?filter=` + term;
        return super.get<any>(url);
    }

    getService(id: string): Promise<any> {
        let url = this.environmentData.commonServiceUrl + `/services/${id}`;
        return super.get<any>(url);
    }

    fetchOdataServices(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata(this.environmentData.commonServiceODataUrl, "/services", filter, selector, skipDeleted);
    }

    getEmployeeData(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.HrserviceODataUrl, "/employeemasters", filter, selector, skipDeleted);
    }

    getBankData(filter: Filter, selectedId: string = ''): Promise<HttpResponse<any>> {
        let url = this.environmentData.accountingserviceUrl + `/bank?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<any>(url);
    }
}