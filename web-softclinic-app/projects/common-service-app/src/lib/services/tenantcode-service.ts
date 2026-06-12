import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { CommonDropdownModel } from "pck-general-components";
import { EnvironmentService, PublicRestService } from "pck-api";
import { TenantCodeConfigurationFacility, TenantcodeModel } from '../models/tenantcode-model';
@Injectable()
export class TenantcodeService extends PublicRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) public environmentData: EnvironmentService
    ) {
        super(http);
    }

    getidformatlist(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.commonServiceUrl + `/tenantcodeconfiguraton/getidformatlist`;
        return super.get<CommonDropdownModel[]>(url);
    }

    getseperatorlist(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.commonServiceUrl + `/tenantcodeconfiguraton/getseperatorlist`;
        return super.get<CommonDropdownModel[]>(url);
    }

    getresetmonthlist(): Promise<CommonDropdownModel[]> {
        let url = this.environmentData.commonServiceUrl + `/tenantcodeconfiguraton/getresetmonthlist`;
        return super.get<CommonDropdownModel[]>(url);
    }

    update(entity: TenantcodeModel): Promise<void> {
        var path = this.environmentData.commonServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(path, entity);
    }
    findallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.commonServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    create(entity: TenantcodeModel[]): Promise<void> {
        var path = this.environmentData.commonServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(path, entity);
    }
    patientfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.patientServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    patientupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.patientServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    patientcreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.patientServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    hrfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.Hrserviceurl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    hrupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.Hrserviceurl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    hrcreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.Hrserviceurl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    labfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.labserviceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    labupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.labserviceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    labcreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.labserviceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    pharmacyfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.PharmacyServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    pharmacyupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.PharmacyServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    pharmacycreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.PharmacyServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    inventoryfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.inventoryServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    inventoryupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.inventoryServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    inventorycreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.inventoryServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    accountingfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.accountingserviceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    accountingupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.accountingserviceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    accountingcreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.accountingserviceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    cpoefindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.cpoeServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    cpoeupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.cpoeServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    cpoecreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.cpoeServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    ipdservicefindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.ipdServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    ipdserviceupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.ipdServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    ipdservicecreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.ipdServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    notificationfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.notificationserviceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    notificationupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.notificationserviceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    notificationcreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.notificationserviceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    userfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.UserServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    userupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.UserServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    usercreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.UserServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    insuranceservicefindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.insuranceServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    insuranceserviceupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.insuranceServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    insurancecreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.insuranceServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    getCodeConfigiurationDetailData(entity: TenantcodeModel): Promise<TenantCodeConfigurationFacility> {
        let url = this.environmentData.commonServiceUrl + `/getCodeConfigiurationDetailData/`;
        return super.post(url, entity);
    }

    assetmanagementfindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.assetServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    assetmanagementupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.assetServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    assetmanagementcreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.assetServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
    maintenancefindallconfiguration(): Promise<TenantcodeModel> {
        let url = this.environmentData.maintenanceManagementServiceUrl + `/tenantcodeconfiguraton/findallconfiguration`;
        return super.get<TenantcodeModel>(url);
    }
    maintenanceupdate(entity: TenantcodeModel): Promise<void> {
        let url = this.environmentData.maintenanceManagementServiceUrl + `/tenantcodeconfiguraton/${entity.id}`;
        return super.put(url, entity);
    }
    maintenancecreate(entity: TenantcodeModel[]): Promise<void> {
        let url = this.environmentData.maintenanceManagementServiceUrl + `/tenantcodeconfiguraton/`;
        return super.post(url, entity);
    }
}