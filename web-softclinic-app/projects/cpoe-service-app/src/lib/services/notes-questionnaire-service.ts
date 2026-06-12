import { HttpClient, HttpResponse } from '@angular/common/http';
import { CpoeRestService } from './base/cpoe-rest-service';
import { EnvironmentService } from 'pck-api';
import { CommonDropdownModel, Filter, ResourceTranslationService } from 'pck-general-components';
import { Injectable, Inject } from '@angular/core';
import { NotesQuestionnaireModel } from '../models/notes-questionnaire-model';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class NotesQuestionnaireService extends CpoeRestService {
    sendTableData = new BehaviorSubject(null);

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getNotesquestionnaires(filter: Filter, selectedId: string = '', genderID): Promise<HttpResponse<NotesQuestionnaireModel>> {
        let url = `/notesquestionnaire?selectedId=` + selectedId + `&gender=` + genderID + `&` + filter.getQueryString();
        return super.getResponse<NotesQuestionnaireModel>(url);
    }

    getNotesQuestionnaire(id: string): Promise<NotesQuestionnaireModel> {
        let url = `/notesquestionnaire/${id}`;
        return super.get<NotesQuestionnaireModel>(url);
    }

    remove(id: string) {
        var path = `/notesquestionnaire/${id}`;
        return this.delete(path, null);
    }

    update(entity: NotesQuestionnaireModel): Promise<void> {
        var path = `/notesquestionnaire/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: NotesQuestionnaireModel): Promise<void> {
        var path = `/notesquestionnaire/`;
        return this.post(path, entity);
    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/notesquestionnaires", filter, selector, skipDeleted);
    }
}