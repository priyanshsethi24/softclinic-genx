import { LocationModel } from "../models/location-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { EnvironmentService } from "pck-api";
import { from, Observable, of } from 'rxjs';

@Injectable()
export class LocationService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }
  getLocations(filter: Filter, selectedId: string = '', selectedTypeId: string = ''): Promise<HttpResponse<LocationModel>> {
    let url =
      `/locations?selectedId=` +
      selectedId +
      `&selectedTypeId=` +
      selectedTypeId +
      `&` +
      filter.getQueryString();
    return super.getResponse<LocationModel>(url);
  }
  getLocation(id: string): Promise<LocationModel> {
    let url = `/locations/${id}`;
    return super.get<LocationModel>(url);
  }
  remove(id: string) {
    var path = `/locations/${id}`;
    return this.delete(path, null);
  }
  update(entity: LocationModel): Promise<void> {
    var path = `/locations/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: LocationModel): Promise<void> {
    var path = `/locations/`;
    return this.post(path, entity);
  }

  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/locations", filter, selector, skipDeleted);
  }

  getSuperParentLocation(parentName: string, selectedId: string): Promise<LocationModel> {
    let url = `/locations/getsuperparent?parentName=` + parentName + `&selectedId=` + selectedId;
    return super.get<LocationModel>(url);
  }


  basicInfo(term: string, responseField: string = "",
    fieldName: string = "",
    fieldValue: string = ""): Observable<CommonDropdownModel[]> {
    if (term === '') {
      return of([]);
    }
    var filterModel = new CustomFilterModel(responseField, false);
    filterModel.addItem(fieldName, fieldValue);
    filterModel.addItem("name", term);

    let url = this.environmentData.commonServiceUrl + `/locations/basicinfo?filter=` + JSON.stringify(filterModel);
    return from(super.get<CommonDropdownModel[]>(url));
  }


}
