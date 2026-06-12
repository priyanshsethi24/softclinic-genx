import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { NotesQuestionnaireModel, SentencebuilderModel } from '../models/sentencebuilder-model';
import { CpoeRestService } from './base/cpoe-rest-service';

@Injectable()
export class SentenceBuilderService extends CpoeRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getSentenceBuilderMasters(filter: Filter, selectedId: string = '', selectedQuestion: string = '', selectedSectionOrBlock: string = ''): Promise<HttpResponse<SentencebuilderModel>> {
        let url = `/sentencebuilder?selectedId=` + selectedId +
            `&selectedQuestion=` +
            selectedQuestion +
            `&selectedSectionOrBlock=` +
            selectedSectionOrBlock + `&`
            + filter.getQueryString();
        return super.getResponse<SentencebuilderModel>(url);
    }

    getSentenceBuilderMaster(id: string): Promise<SentencebuilderModel> {
        let url = `/sentencebuilder/${id}`;
        return super.get<SentencebuilderModel>(url);
    }

    getsentencebuilderSection(id: string) {
        let path = `/sentencebuilder/FindBySectionbuildData?sectionorblockid=` + id;
        return super.get<SentencebuilderModel[]>(path);
    }

    remove(id: string) {
        var path = `/sentencebuilder/${id}`;
        return this.delete(path, null);
    }

    update(entity: SentencebuilderModel): Promise<void> {
        var path = `/sentencebuilder/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: SentencebuilderModel): Promise<void> {
        var path = `/sentencebuilder/`;
        return this.post(path, entity);
    }

    fetchOdataSentence(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/sentencebuildersmaster", filter, selector, skipDeleted);
    }

    getNotesQue(id: string): Promise<NotesQuestionnaireModel> {
        let url = `/notesquestionnaire/${id}`;
        return super.get<NotesQuestionnaireModel>(url);
    }
    getbysectionorblockid(id: string, templateId: string): Promise<SentencebuilderModel[]> {
        let url = `/sentencebuilder/getbysectionorblockid?id=` + id + `&templateId=` + templateId;
        return super.get<SentencebuilderModel[]>(url);
    }

}
