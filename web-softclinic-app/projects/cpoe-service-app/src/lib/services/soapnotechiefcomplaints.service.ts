import { Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Filter, CommonDropdownModel, ResourceTranslationService, CustomFilterModel } from 'pck-general-components';
import { Inject } from '@angular/core';
import { CpoeRestService } from './base/cpoe-rest-service';
import { SoapNoteChiefComplaintsModel } from '../models/soapnotechiefcomplaints-model';
import { Observable, from, of } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class SoapnotechiefcomplaintsService extends CpoeRestService {

  constructor(@Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService) {
    super(http, environmentData, translationService);
  }

  getSoapNoteChiefComplains(filter: Filter, selectedId: string = '', appoinmentId: string = '', patientId: string = ''): Promise<HttpResponse<SoapNoteChiefComplaintsModel>> {
    let url = `/SoapNoteChiefComplain?selectedId=` + selectedId +
      `&appoinmentId=` + appoinmentId +
      `&patientId=` +
      patientId +
      `&` + filter.getQueryString();
    return super.getResponse<SoapNoteChiefComplaintsModel>(url);
  }

  getSoapNoteChiefComplain(id: string): Promise<SoapNoteChiefComplaintsModel> {
    let url = `/SoapNoteChiefComplain/${id}`;
    return super.get<SoapNoteChiefComplaintsModel>(url);
  }

  remove(id: string) {
    var path = `/SoapNoteChiefComplain/${id}`;
    return this.delete(path, null);
  }

  update(entity: SoapNoteChiefComplaintsModel): Promise<void> {
    var path = `/SoapNoteChiefComplain/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: SoapNoteChiefComplaintsModel): Promise<void> {
    var path = `/SoapNoteChiefComplain/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/SoapNoteChiefComplain", filter, selector, skipDeleted);
  }

  search(term: string, responseField: string = "",
    fieldName: string = "",
    fieldValue: string = "", freetext: boolean = false): Observable<CommonDropdownModel[]> {
    if (term === '' || freetext == true || term.length < 3) {
      return of([]);
    }
    var filterModel = new CustomFilterModel(responseField, true);
    filterModel.addItem(fieldName, fieldValue);
    filterModel.addItem("name", term);
    filterModel.addItem("freetext", freetext);
    let url = `/ChiefComplaints/basicinfo?filter=` + JSON.stringify(filterModel);
    return from(super.get<CommonDropdownModel[]>(url));
  }

  getbypatientIdAppointmentIds(id: string, appointmentId: string[]): Promise<SoapNoteChiefComplaintsModel> {
    let url = `/SoapNoteChiefComplain/getbypatientIdAppointmentIds?id=` + id + `&appointmentId=` + appointmentId;
    return super.get<SoapNoteChiefComplaintsModel>(url);
  }
}
