import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { DiagnosisModel, DiagnosisTreeData } from '../models/diagnosis-model';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, CustomFilterModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { CpoeRestService } from './base/cpoe-rest-service';
import { DiagnosisDataModel } from '../models/diagnosis-data-model';
import { from, Observable, of } from 'rxjs';

@Injectable()
export class DiagnosisService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getDiagnosisList(filter: Filter, selectedId: string = '', terminologyId: string = '', freetext: boolean = false): Promise<HttpResponse<DiagnosisModel>> {
        let url = `/diagnosis?selectedId=` + selectedId +
            `&terminologyId=` + terminologyId +
            `&freetext=` + freetext +
            `&` + filter.getQueryString();
        return super.getResponse<DiagnosisModel>(url);
    }

    getDiagnosis(id: string): Promise<DiagnosisModel> {
        let url = `/diagnosis/${id}`;
        return super.get<DiagnosisModel>(url);
    }

    remove(id: string) {
        var path = `/diagnosis/${id}`;
        return this.delete(path, null);
    }
    update(entity: DiagnosisTreeData): Promise<DiagnosisTreeData> {
        var path = `/diagnosis/${entity.id}`;
        return this.putWithResult(path, entity);
    }


    create(entity: DiagnosisTreeData): Promise<DiagnosisTreeData> {
        var path = `/diagnosis/`;
        return this.post(path, entity);
    }
    GetDiagnosisAllDataList(): Promise<DiagnosisModel> {
        let url = `/diagnosis/getdiagnosisdataList`;
        return super.get<DiagnosisModel>(url);
    }


    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/diagnosiss", filter, selector, skipDeleted);
    }
    GetAllDiagnosissList(): Promise<DiagnosisTreeData[]> {
        let url = `/diagnosis/getAlldiagnosis`;
        return super.get<DiagnosisTreeData[]>(url);
    }
    getdiagnosisdata(id: string): Promise<DiagnosisModel> {
        let url = `/diagnosis/diagnosisdata?id=` + id;
        return super.get<DiagnosisModel>(url);
    }
    GetChildByParentId(id: string): Promise<DiagnosisTreeData[]> {
        let url = `/diagnosis/GeAllChildByParentId?id=` + id;
        return super.get<DiagnosisTreeData[]>(url);
    }
    GetChildByTerminologyId(id: string): Promise<DiagnosisTreeData[]> {
        let url = `/diagnosis/GeAllChildByTerminologyId?id=` + id;
        return super.get<DiagnosisTreeData[]>(url);
    }

    flatJsonArray(flattenedAray: Array<DiagnosisTreeData>, node: DiagnosisTreeData[]) {

        const array: Array<DiagnosisTreeData> = flattenedAray;
        node.forEach(element => {
            if (element.children) {
                array.push(element);
                this.flatJsonArray(array, element.children);
            }
        });
        return array;
    }

    findNodeMaxNodeLevel(node: DiagnosisTreeData[]) {
        const flatArray = this.flatJsonArray([], node);
        const flatArrayWithoutChildren = [];
        flatArray.forEach(element => {
            flatArrayWithoutChildren.push(element.nodeLevel);
        });
        return Math.max(...flatArrayWithoutChildren);
    }

    findPosition(id: string, data: DiagnosisTreeData[]) {
        for (let i = 0; i < data.length; i += 1) {
            if (id === data[i].id) {
                return i;
            }
        }
    }

    findFatherNode(id: string, data: DiagnosisTreeData[]) {

        for (let i = 0; i < data.length; i += 1) {
            const currentFather = data[i];

            if (currentFather.children == null)
                currentFather.children = [];

            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id === currentFather.children[z]['id']) {
                    return [currentFather, z];
                }
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id !== currentFather.children[z]['id']) {
                    const result = this.findFatherNode(id, currentFather.children);
                    if (result !== false) {
                        return result;
                    }
                }
            }
        }
        return false;
    }

    findCurrentNode(id: string, data: DiagnosisTreeData[]) {

        for (let i = 0; i < data.length; i += 1) {
            const currentFather = data[i];

            if (currentFather.children == null)
                currentFather.children = [];

            if (currentFather.id == id) {
                return [currentFather, i];
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id === currentFather.children[z]['id']) {
                    return [currentFather.children[z], z];
                }
            }
            for (let z = 0; z < currentFather.children.length; z += 1) {
                if (id !== currentFather.children[z]['id']) {
                    const result = this.findCurrentNode(id, currentFather.children);
                    if (result !== false) {
                        return result;
                    }
                }
            }
        }
        return false;
    }

    search(term: string, responseField: string = "",
        fieldName: string = "",
        fieldValue: string = "", freeText: boolean = false): Observable<DiagnosisModel[]> {
        if (term === '' || freeText == true || term.length < 3) {
            return of([]);
        }
        var filterModel = new CustomFilterModel(responseField, true);
        filterModel.addItem(fieldName, fieldValue);
        filterModel.addItem("description", term);
        filterModel.addItem("freetext", freeText);
        let url = `/Diagnosis/basicinfo?filter=` + JSON.stringify(filterModel);
        return from(super.get<DiagnosisModel[]>(url));
    }


    GetAllDaignosis(): Promise<any[]> {
        let url = `/diagnosis/getalldata`;
        return super.get<any[]>(url);
    }
    getbydiagnosisdistinct(): Promise<any> {
        let url = `/diagnosis/getbydiagnosisdistinct`;
        return super.get<any>(url);
    }

}