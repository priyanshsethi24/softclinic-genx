import { Injectable, Inject } from '@angular/core';
import { InventoryRestService } from './base/inventory-rest-service';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { ProcurementTaxModel } from '../models/procurement-tax-model';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable()

export class ProcurementTaxService extends InventoryRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    itemDetails = new Subject();
    taxStructureId = new BehaviorSubject(null);

    getAllData(
        filter: Filter,
        facilityId: string = "",
        applicableTo: string = '',
        taxStructure: string = '',
        status: string = ''
    ): Promise<HttpResponse<ProcurementTaxModel>> {
        let url =
            '/TaxConfiguration?facilityId=' + facilityId + '&applicableTo=' + applicableTo + '&TaxStructureId=' + taxStructure + '&configurationStatus=' + status + '&' + filter.getQueryString();
        return super.getResponse<ProcurementTaxModel>(url);
    }


    getProcurementTaxDetail(id: string): Promise<ProcurementTaxModel> {
        let url = `/TaxConfiguration/${id}`;
        return super.get<ProcurementTaxModel>(url);
    }

    update(entity: ProcurementTaxModel): Promise<void> {
        var path = `/TaxConfiguration/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: ProcurementTaxModel): Promise<void> {
        var path = `/TaxConfiguration/`;
        return this.post(path, entity);
    }

    getTaxData(id: string): Promise<ProcurementTaxModel> {
        let url = `/TaxConfiguration/${id}`;
        return super.get<ProcurementTaxModel>(url);
    }

}