import { BedmasterModel } from '../models/bedmaster-model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';
import { OperationAddModel } from '../models/operation-theatre-model';

@Injectable()

export class OperationtheatreService extends IpdRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getOperationList(
    filter: Filter,
    selectedId: string = '',
    selectedPatientId: string = '',
    selectedProcedureId: string = '',
    selectedHospitalId: string = '',
    selectedDepartmentId: string = '',
    selectedClinicId: string = '',
    selectedDoctorId: string = '',
    operationFromDate: string = '',
    operationToDate: string = '',
    operationStatus: string = ''
  ): Promise<HttpResponse<OperationAddModel>> {
    let url = `/operationtheatre?selectedId=` + selectedId +
      `&selectedPatientId=` + selectedPatientId +
      `&selectedProcedureId=` + selectedProcedureId +
      `&selectedHospitalId=` + selectedHospitalId +
      `&selectedDepartmentId=` + selectedDepartmentId +
      `&selectedClinicId=` + selectedClinicId +
      `&selectedDoctorId=` + selectedDoctorId +
      `&operationFromDate=` + operationFromDate +
      `&operationToDate=` + operationToDate +
      `&operationStatus=` + operationStatus +
      `&` + filter.getQueryString();
    return super.getResponse<OperationAddModel>(url);
  }

  getOperationTheatre(id: string): Promise<OperationAddModel> {
    let url = `/operationtheatre/${id}`;
    return super.get<OperationAddModel>(url);
  }

  remove(id: string) {
    var path = `/operationtheatre/${id}`;
    return this.delete(path, null);
  }

  update(entity: OperationAddModel): Promise<void> {
    var path = `/operationtheatre/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: OperationAddModel): Promise<void> {
    var path = `/operationtheatre/`;
    return this.post(path, entity);

  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetchOdataByPost("/bedslist", filter, selector, skipDeleted);
  }
}