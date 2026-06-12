import { Injectable, Inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { EnvironmentService, PublicRestService } from "pck-api";

@Injectable()
export class SharedService extends PublicRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) public environmentData: EnvironmentService
    ) {
        super(http);

    }
    getReadJsonFile(fileName: string): Promise<any> {
        var url = this.environmentData.notificationserviceUrl + '/TemplateSetting/getjsonmatadata?jsonName=' + fileName.toString();
        return super.get<any>(url);
    }
}