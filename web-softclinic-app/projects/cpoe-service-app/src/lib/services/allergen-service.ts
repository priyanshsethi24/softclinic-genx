import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable, Inject } from '@angular/core';
import { CpoeRestService } from './base/cpoe-rest-service';
import { EnvironmentService } from 'pck-api';
import { AllergenmasterModel } from '../models/allergenmaster-model';
import { CommonDropdownModel, CustomFilterModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { from, Observable, of } from 'rxjs';


@Injectable()
export class AllergenService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAllergenmasters(filter: Filter, selectedId: string = '', allergycategoryId: string = "", terminologyId: string = '', freeText?: boolean, isActiveOnly: boolean = false): Promise<HttpResponse<AllergenmasterModel>> {
        let url = `/allergenmaster?selectedId=` + selectedId + `&allergyCategory=` + allergycategoryId + `&terminologyId=` + terminologyId + `&freetext=` + freeText + `&isActiveOnly=` + isActiveOnly + `&` + filter.getQueryString();
        return super.getResponse<AllergenmasterModel>(url);
    }

    getAllergenmaster(id: string): Promise<AllergenmasterModel> {
        let url = `/allergenmaster/${id}`;
        return super.get<AllergenmasterModel>(url);
    }

    remove(id: string) {
        var path = `/allergenmaster/${id}`;
        return this.delete(path, null);
    }

    update(entity: AllergenmasterModel): Promise<void> {
        var path = `/allergenmaster/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: AllergenmasterModel): Promise<void> {
        var path = `/allergenmaster/`;
        return this.post(path, entity);
    }


    fetchOdatas(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/allergenmasters", filter, selector, skipDeleted);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return new Promise((resolve) => {
            let response = localStorage.getItem(this.translationService.translate('LocalStorageConstant.AllergenMaster'));
            if (response && response != null) {
                resolve(JSON.parse(response));
            }
            else {
                this.fetchOdatas("", "name,displayName,id,allergyCategory", skipDeleted).then((response) => {
                    localStorage.setItem(this.translationService.translate('LocalStorageConstant.AllergenMaster'), JSON.stringify(response));
                    resolve(response);
                });
            }
        })
    }

    search(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = "", freeText: boolean = false): Observable<CommonDropdownModel[]> {
        if (term === '' || freeText == true || term.length < 3) {
            return of([]);
        }
        var filterModel = new CustomFilterModel(responseField, true);
        filterModel.addItem(fieldName, fieldValue);
        filterModel.addItem("name", term);
        filterModel.addItem("freetext", freeText);
        let url = `/allergenmaster/basicinfo?filter=` + JSON.stringify(filterModel);
        return from(super.get<CommonDropdownModel[]>(url));
    }

}
