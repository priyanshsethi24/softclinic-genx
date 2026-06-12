import { HttpClient, HttpResponse } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { IpdRestService } from './base/ipd-rest-service';
import { BedtransferModel } from '../models/bedtransfer-model';

@Injectable()

export class BedtransferService extends IpdRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    /*
  
    getBedmaster(id: string): Promise<BedtransferModel> {
      let url = `/bedslist/${id}`;
      return super.get<BedtransferModel>(url);
    }*/

    getBedTransfers(filter: Filter, selectedId: string = ''): Promise<HttpResponse<BedtransferModel>> {
        let url = `/bedtransferrequest?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<BedtransferModel>(url);
    }

    update(entity: BedtransferModel): Promise<void> {
        var path = `/bedtransferrequest/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: BedtransferModel): Promise<void> {
        var path = `/bedtransferrequest/`;
        return this.post(path, entity);

    }

    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/bedtransfer", filter, selector, skipDeleted);
    }

}