import { Injectable } from '@angular/core';
import { CommonDropdownModel } from 'pck-general-components';
import { HttpResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  getItemNameSearch(term: string): Promise<any> {
    return Promise.resolve({ body: [] });
  }

  getStaticgeneralmasterlistbyIds(ids: string[]): Promise<CommonDropdownModel[]> {
    return Promise.resolve([]);
  }

  manufacturervendorsOdata(filter: string, selector: string): Promise<any> {
    return Promise.resolve({ value: [] });
  }

  getbranchlistByUserID(userId: string): Promise<HttpResponse<any>> {
    return Promise.resolve(new HttpResponse({ body: [] }));
  }
}
