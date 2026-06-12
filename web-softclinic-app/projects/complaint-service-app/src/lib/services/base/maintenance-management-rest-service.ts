import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceManagementRestService {
  constructor(
    protected http: HttpClient,
    protected environmentData?: EnvironmentService,
    protected translationService?: ResourceTranslationService
  ) { }

  delete(path: string, params?: any): Promise<any> {
    return this.http.delete(path, { params }).toPromise();
  }

  put(path: string, entity: any): Promise<any> {
    return this.http.put(path, entity).toPromise();
  }

  post(path: string, entity: any): Promise<any> {
    return this.http.post(path, entity).toPromise();
  }

  get<T>(path: string): Promise<T> {
    return this.http.get<T>(path).toPromise();
  }

  getResponse<T>(path: string): Promise<HttpResponse<T>> {
    return this.http.get<T>(path, { observe: 'response' }).toPromise();
  }

  fetch_Odata(endpoint: string, filter: string, selector: string, skipDeleted: boolean = true): Promise<any> {
    const url = `${endpoint}?$filter=${filter}&$select=${selector}`;
    return this.http.get(url).toPromise();
  }
}