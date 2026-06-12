
import { Injectable, Inject } from '@angular/core';
import { BehaviorSubject, Observable, from, of } from 'rxjs';
import { TreeData, DrugClassficationModel } from '../models/DrugClaassifcation-model';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { PharmacyRestService } from './base/pharmacy-rest-service.ts';
import { ResourceTranslationService } from 'pck-general-components';

@Injectable({
    providedIn: 'root'
})
export class DrugClassficationService extends PharmacyRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    GetDrungClassficationList(): Promise<TreeData[]> {
        let url = `/DrugClassification/getAlldrugclassifications`;
        return super.get<TreeData[]>(url);
    }
    GetChildByParentId(id: string): Promise<TreeData[]> {
        let url = `/DrugClassification/GeAllChildByParentId?id=` + id;
        return super.get<TreeData[]>(url);
    }
    create(entity: TreeData): Promise<TreeData> {
        var path = `/DrugClassification/`;
        return this.post(path, entity);
    }
    remove(id: string) {
        var path = `/DrugClassification/${id}`;
        return this.delete(path, null);
    }
    // update(entity: TreeData): Promise<TreeData> {
    //     var path = `/DrugClassification/${entity.id}`;
    //     return this.putWithResult(path, entity);
    // }

    update(entity: TreeData): Promise<TreeData> {
        var path = `/DrugClassification/${entity.id}`;
        return this.putWithResult(path, entity);
    }
    search(term: string): Observable<any> {
        if (term === '') {
            return of([]);
        }
        let url = `/DrugClassification/GetClassficationByName?name=` + term;
        return from(super.get<any>(url));
    }
}
