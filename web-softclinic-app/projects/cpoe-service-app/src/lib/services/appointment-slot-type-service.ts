import { AppointmentSlotTypeModel } from "../models/appointment-slot-type-model";
import { HttpClient, HttpResponse } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { Filter, PagedData, CommonDropdownModel, CustomFilterModel, ResourceTranslationService } from "pck-general-components";
import { EnvironmentService } from "pck-api";
import { CpoeRestService } from './base/cpoe-rest-service';
//import { PatientRestService } from "./base/patient-rest-service";

@Injectable()
export class AppointmentSlotTypeService extends CpoeRestService {
    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }
    getAppointmentSlotTypeList(
        filter: Filter,
        selectedId: string = ""
    ): Promise<HttpResponse<AppointmentSlotTypeModel>> {
        let url = `/AppointmentSlotTypes?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<AppointmentSlotTypeModel>(url);
    }
    getAppointmentSlotType(id: string): Promise<AppointmentSlotTypeModel> {
        let url = `/AppointmentSlotTypes/${id}`;
        return super.get<AppointmentSlotTypeModel>(url);
    }
    remove(id: string) {
        var path = `/AppointmentSlotTypes/${id}`;
        return this.delete(path, null);
    }
    update(entity: AppointmentSlotTypeModel): Promise<void> {
        var path = `/AppointmentSlotTypes/${entity.id}`;
        return this.put(path, entity);
    }
    create(entity: AppointmentSlotTypeModel): Promise<void> {
        var path = `/AppointmentSlotTypes/`;
        return this.post(path, entity);
    }
    fetchOdata(filter: string, selector: string, skipDeleted = true): Promise<any> {
        return super.fetch_Odata("/appointmentSlotType", filter, selector, skipDeleted);
    }
}
