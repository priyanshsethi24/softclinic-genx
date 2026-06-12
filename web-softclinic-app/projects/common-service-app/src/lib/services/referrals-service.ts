import { ReferralsModel } from "../models/referrals-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";

@Injectable()
export class ReferralsService extends CommonModuleRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getReferralss(
        filter: Filter,
        selectedId: string = "",
        countryId: string = "",
        stateId: string = "",
        districtId: string = "",
        cityId: string = ""
    ): Promise<HttpResponse<ReferralsModel>> {
        let url =
            `/referralss?selectedId=` +
            selectedId +
            `&countryId=` +
            countryId +
            `&stateId=` +
            stateId +
            `&districtId=` +
            districtId +
            `&cityId=` +
            cityId +
            `&` +
            filter.getQueryString();
        return super.getResponse<ReferralsModel>(url);
    }
    getReferrals(id: string): Promise<ReferralsModel> {
        let url = `/referralss/${id}`;
        return super.get<ReferralsModel>(url);
    }

    remove(id: string) {
        var path = `/referralss/${id}`;
        return this.delete(path, null);
    }
    update(entity: ReferralsModel): Promise<void> {

        var path = `/referralss/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ReferralsModel): Promise<void> {
        var path = `/referralss/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/referralss", filter, selector, skipDeleted);
    }
}
