import { Injectable, Inject } from "@angular/core";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from "pck-api";
import { Filter, ResourceTranslationService } from "pck-general-components";

import { Subject } from "rxjs";
import { MISReportModel } from "../models/report-model";
import { ReportviewerRestService } from "./base/reportviewer-rest-service";

@Injectable()
export class MISReportService extends ReportviewerRestService {
  filterItems = new Subject();
  allItem = new Subject();

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) environmentData: EnvironmentService,
    @Inject(ResourceTranslationService)
    translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  getItemNameSearch(filter: string): Promise<HttpResponse<any>> {
    let url = `/item/getiteminfolist?filter=` + filter;
    return super.getResponse<any>(url);
  }

  update(entity: MISReportModel): Promise<void> {
    var path = `/reportgrouprelation/${entity.id}`;
    return this.put(path, entity);
  }

  create(entity: MISReportModel): Promise<void> {
    var path = `/reportgrouprelation/`;
    return this.post(path, entity);
  }

  fetch_Enum_Data(enumType: string): Promise<any> {
    var url = `/general/enumsbytype/` + enumType;
    return super.get<any>(url);
  }

  getModuleFields(filter: string): Promise<HttpResponse<any>> {
    let url = `/reportmodulerelation/findbymodulename?filter=` + filter;
    return super.getResponse<any>(url);
  }

  getSavedReports() {
    let url = "/reportgrouprelation/findallgroupname";
    return super.get<any>(url);
  }

  /*getDocumentData(id: string): Promise<MISReportModel> {
        let url = `/goodsreceiptnote/${id}`;
        return super.get<MISReportModel>(url);
    }

    getDocumentItemList(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<MISReportModel>> {
        let url =
            `/goodsreceiptnote?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<MISReportModel>(url);
    }

    getDocumentItem(id: string): Promise<MISReportModel> {
        let url = `/goodsreceiptnote/${id}`;
        return super.get<MISReportModel>(url);
    }*/
}
