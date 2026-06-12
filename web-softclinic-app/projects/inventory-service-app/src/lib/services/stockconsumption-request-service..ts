import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';

import { Subject } from 'rxjs';
import { ItemDetailModel, StockConsumptionRequestModel } from '../models/stock-consumption-request-model';

@Injectable()
export class StockConsumptionRequestService extends InventoryRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  itemInfoDetails = new Subject();
  deletePurchaseItem = new Subject();

  getConsumptionData(id: string): Promise<StockConsumptionRequestModel> {
    let url = `/stockconsumptionrequest/${id}`;
    return super.get<StockConsumptionRequestModel>(url);
  }

  update(entity: StockConsumptionRequestModel): Promise<void> {
    var path = `/stockconsumptionrequest/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: StockConsumptionRequestModel): Promise<void> {
    var path = `/stockconsumptionrequest/`;
    return this.post(path, entity);
  }

  /*storeId: string = "",
      documentStatus: string = '',
      adjustmentType: string = '',
      docSource: string = '',
      fromDate: string = '',
      toDate: string = '',*/
  getConsumptionListData(filter: Filter, fromDate: any = '', toDate: any = '', storeId: string = '', departmentId: string = '', documentStatus: string = '', selectedId: string = ''

  ): Promise<HttpResponse<StockConsumptionRequestModel>> {
    if (fromDate != '') {
      fromDate = new Date(fromDate).toDateString();
    }
    if (toDate != '') {
      toDate = new Date(toDate).toDateString();
    }
    let url =
      `/stockconsumptionrequest?fromDate=` + fromDate
      + `&toDate=` + toDate
      + `&storeId=` + storeId
      + `&departmentId=` + departmentId
      + `&documentStatus=` + documentStatus
      + `&selectedId=` + selectedId
      + `&` + filter.getQueryString();
    return super.getResponse<StockConsumptionRequestModel>(url);
  }

  getItemPreviousRequest(itemId: string, storeId: string): Promise<StockConsumptionRequestModel[]> {
    let url = `/stockconsumptionrequest/getItemPreviousRequest?itemId=${itemId}&storeId=${storeId}`;
    return super.get<StockConsumptionRequestModel[]>(url);
  }

  loadApprovedRequest(filter: Filter, storeId: string, departmentId: string, facilityId: string): Promise<ItemDetailModel[]> {
    let url = `/stockconsumptionrequest/loadApprovedRequest?${filter.getQueryString()}&storeId=${storeId}&departmentId=${departmentId}&facilityId=${facilityId}`;
    return super.get<ItemDetailModel[]>(url);
  }
}
