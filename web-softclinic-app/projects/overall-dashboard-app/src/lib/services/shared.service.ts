import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService, PublicRestService } from 'pck-api';
import { CommonDropdownModel, Filter } from 'pck-general-components';

@Injectable()
export class SharedService extends PublicRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
  ) {
    super(http);
  }

  getFacilityList(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      '/facilities',
      filter,
      selector,
      skipDeleted
    );
  }

  getDepartmentList(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata(
      this.environmentData.commonServiceODataUrl,
      '/departments',
      filter,
      selector,
      skipDeleted
    );
  }

  getUserPreference(userid: string): Promise<any> {
    var url = this.environmentData.UserServiceUrl + `/userpreferences/findbymodname?id=` + userid;
    return super.get<any>(url);
  }

  getUser(id: string): Promise<any> {
    let url = this.environmentData.UserServiceUrl + `/users/${id}`;
    return super.get<any>(url);
  }
}
