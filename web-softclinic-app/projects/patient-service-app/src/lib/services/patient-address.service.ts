import { Inject, Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { PatientRestService } from "./base/patient-rest-service";
import { ResourceTranslationService } from 'pck-general-components';
import { PatientAddressModel } from '../models/patient-address-model';
import { Subject } from 'rxjs';

@Injectable()
export class PatientAddressService extends PatientRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  AddressServiceType = new Subject();
  // remove(id: string) {
  //   var path = `/PatientRegistration/${id}`;
  //   return this.delete(path, null);
  // }
  // update(entity: PatientregistrationModel): Promise<void> {
  //   var path = `/PatientRegistration/${entity.patregi.id}`;
  //   return this.put(path, entity);
  // }

  create(entity: PatientAddressModel): Promise<void> {
    var path = `/PatientAddress/`;
    return this.post(path, entity);
  }

  // createPatientAddress(entity: PatientregistrationModel): Promise<void> {
  //   var path = `/PatientAddress/`;
  //   return this.post(path, entity);
  // }
}
