import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { EnvironmentService } from "pck-api";
import { PatientRestService } from "./base/patient-rest-service";
import { FileManagerModel } from "../models/file-manager-model";
import { Filter, CommonDropdownModel, ResourceTranslationService } from "pck-general-components";
import { Observable, from, of } from 'rxjs';
@Injectable()
export class FileManagerService extends PatientRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getfilemanagers(
    filter: Filter,
    patientId?: string
  ): Promise<HttpResponse<FileManagerModel>> {
    let url =
      `/filemanager?patientId=` + patientId + `&` + filter.getQueryString();
    return super.getResponse<FileManagerModel>(url);
  }
  getFilemanager(id: string): Promise<FileManagerModel> {
    let url = `/filemanager/${id}`;
    return super.get<FileManagerModel>(url);
  }
  remove(id: string) {
    var path = `/filemanager/${id}`;
    return this.delete(path, null);
  }
  update(entity: FileManagerModel): Promise<void> {
    var path = `/filemanager/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: FileManagerModel): Promise<void> {
    var path = `/filemanager/`;
    return this.post(path, entity);
  }
  search(term: string): Observable<CommonDropdownModel[]> {
    if (term === '') {
      return of([]);
    }
    var url = `/PatientRegistration/getencpatientlist/?filter=` + term;
    return from(super.get<CommonDropdownModel[]>(url));
  }
  getGroupList(): Promise<CommonDropdownModel[]> {
    let url = `/filemanager/getgrouplist`;
    return super.get<CommonDropdownModel[]>(url);
  }
}
