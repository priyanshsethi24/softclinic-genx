import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";
import { CommonDropdownModel, CustomFilterModel } from 'pck-general-components';

@Injectable()
export class SharedService extends PublicRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) public environmentData: EnvironmentService
    ) {
        super(http);
    }

    getuserlist(
        responseField: string = "",
        fieldName: string = "",
        fieldValue: string = ""
    ): Promise<CommonDropdownModel[]> {
        var filterModel = new CustomFilterModel(responseField, true);
        filterModel.addItem(fieldName, fieldValue);

        let url = this.environmentData.UserServiceUrl + `/users/basicinfo?filter=` + JSON.stringify(filterModel);
        return super.get<CommonDropdownModel[]>(url);
    }
}