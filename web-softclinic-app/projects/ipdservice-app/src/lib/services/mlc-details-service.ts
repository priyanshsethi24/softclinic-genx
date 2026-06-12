import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { IpdRestService } from './base/ipd-rest-service';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';

@Injectable({
  providedIn: 'root'
})
export class MLCDetailsService extends IpdRestService {
  private readonly controllerRoute = '/mlcdetails';

  constructor(
    public http: HttpClient,
    public environmentData: EnvironmentService,
    public translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getMLCDetailsById(id: string): Promise<any> {
    return this.get(`${this.controllerRoute}/${id}`);
  }

  createMLCDetails(mlcDetails: any): Promise<any> {
    return this.post(this.controllerRoute, mlcDetails);
  }

  updateMLCDetails(id: string, mlcDetails: any): Promise<void> {
    return this.put(`${this.controllerRoute}/${id}`, mlcDetails);
  }

  deleteMLCDetails(id: string): Promise<void> {
    return this.delete(`${this.controllerRoute}/${id}`, {});
  }

  getMLCDetailsList(filter: string = '', selector: string = ''): Promise<any> {
    return this.fetch_Odata(this.controllerRoute, filter, selector);
  }
}
