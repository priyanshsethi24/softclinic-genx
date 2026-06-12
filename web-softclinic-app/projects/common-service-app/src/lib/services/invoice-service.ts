import { Injectable, Inject } from "@angular/core";
import { CommonModuleRestService } from "./base/common-module-rest-service";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Filter, ResourceTranslationService } from "pck-general-components";
import { InvoiceModel } from "../models/invoice-model";
import { EnvironmentService } from "pck-api";
@Injectable()
export class InvoiceService extends CommonModuleRestService {
  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getInvoices(
    filter: Filter,
    selectedId: string = ""
  ): Promise<HttpResponse<InvoiceModel>> {
    let url =
      `/invoices?selectedId=` + selectedId + `&` + filter.getQueryString();
    return super.getResponse<InvoiceModel>(url);
  }

  getInvoice(id: string): Promise<InvoiceModel> {
    let url = `/invoices/${id}`;
    return super.get<InvoiceModel>(url);
  }


  remove(id: string) {
    var path = `/invoices/${id}`;
    return this.delete(path, null);
  }

  update(entity: InvoiceModel): Promise<void> {
    var path = `/invoices/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: InvoiceModel): Promise<void> {
    var path = `/invoices/`;
    return this.post(path, entity);
  }
  fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
    return super.fetch_Odata("/invoices", filter, selector, skipDeleted);
  }
}
