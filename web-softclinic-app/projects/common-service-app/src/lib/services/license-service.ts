import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { ResourceTranslationService } from 'pck-general-components';
@Injectable()
export class LicenseService extends CommonModuleRestService {
    // modules: ["MasterManagement", "OPD", "IPD"];
    // licenseStatus: '[{ "MasterManagement": { "status": "subscribed", "startdate": "", "expiery": "" }}, { "OPD": { "status": "trial", "startdate": "", "expiery": "" }}, { "IPD": { "status": "trial", "startdate": "", "expiery": "" }}]';

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getLicenseDetails(module: String) {
        // return this.licenseStatus[module.toString()];
    }

    isEnabled(module: string) {
        var getobj = '[{ "MasterManagement": { "status": "subscribed", "startdate": "", "expiery": "" } }, { "OPD": { "status": "trial", "startdate": "", "expiery": "" } }, { "IPD": { "status": "trial", "startdate": "", "expiery": "" } }]';
        var objNode = JSON.parse(getobj).find(obj => obj.hasOwnProperty(module))[module.toString()];
        if (objNode["status"] === "subscribed") { return true; }
        else { return false; }
    }
}
