import { HttpClient } from "@angular/common/http";
import { Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";


export class ReceiptList extends CommonModuleRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

}


