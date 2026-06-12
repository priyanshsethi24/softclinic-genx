import { HttpClient, HttpResponse } from "@angular/common/http";
import { RestService, RejectedResponse, EnvironmentService } from "pck-api";
import { CommonDropdownModel, ResourceTranslationService } from 'pck-general-components';

export class DashboardModuleRestService extends RestService {
    constructor(
        public http: HttpClient,
        public environmentData: EnvironmentService,
        public translationService: ResourceTranslationService
    ) {
        super(http, environmentData.commonServiceUrl);
    }


    protected fetch_Odata(entityRoute: string, filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.FETCH_ODATA(this.environmentData.commonServiceODataUrl, entityRoute, filter, selector, skipDeleted);
    }

    // public fetch_Enum(enumType: string): Promise<any> {
    //     return super.GET(`/general/enumsbytype/${enumType}`);
    // }
    public fetch_Enum(enumType: string): Promise<CommonDropdownModel[]> {
        const path = `/general/enumsbytype/${enumType}`;

        return super.GETWITHRESOLVER<CommonDropdownModel[], CommonDropdownModel[]>(path, (response) => {

            response.forEach(item => {
                item.displayName = this.translationService.translate("Enum.Dashboard." + item.id);
            });

            return response;
        });
    }

    protected get<T>(path: string): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            super.GET<T>(path).then(
                (response) => {
                    resolve(response);
                },
                (rejected) => {
                    reject(rejected);
                }
            );
        });
    }

    protected getResponse<T>(path: string): Promise<HttpResponse<T>> {
        return new Promise<HttpResponse<T>>((resolve, reject) => {
            super.GETRESPONSE<T>(path).then(
                (response: any) => {
                    resolve(response);
                },
                (rejected) => {
                    reject(rejected);
                }
            );
        });
    }

    protected post<T>(path: string, request: any): Promise<T> {
        return new Promise<T>((resolve, reject) => {
            super.POST<T>(path, request).then(
                (response) => {
                    resolve(response);
                },
                (rejected) => {
                    reject(rejected);
                }
            );
        });
    }

    protected put(path: string, request: any): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            super.PUT<void>(path, request).then(
                (response) => {
                    resolve();
                },
                (rejected) => {
                    reject(rejected);
                }
            );
        });
    }

    protected delete(path: string, request: any): Promise<void> {
        return new Promise<void>((resolve, reject) => {
            super.DELETE<void>(path, request).then(
                (response) => {
                    resolve();
                },
                (rejected) => {
                    reject(rejected);
                }
            );
        });
    }
}
