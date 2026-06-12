import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import { EnvironmentService } from 'pck-api';
import { Filter, ResourceTranslationService } from 'pck-general-components';
import { HrRestService } from '../services/base/hr-rest-service';
import { AttendanceModel } from '../models/attendance-model';

@Injectable()
export class AttendanceModelService extends HrRestService {

    constructor(
        @Inject(HttpClient) http: HttpClient,
        @Inject(EnvironmentService) environmentData: EnvironmentService,
        @Inject(ResourceTranslationService) translationService: ResourceTranslationService
    ) {
        super(http, environmentData, translationService);
    }

    getAttendancesRecords(filter: Filter, selectedId: string = ''): Promise<HttpResponse<AttendanceModel>> {
        let url = `/Attendance?selectedId=` + selectedId + `&` + filter.getQueryString();
        return super.getResponse<AttendanceModel>(url);
    }

    getAttendancesDataById(id: string): Promise<AttendanceModel> {
        let url = `/Attendance/${id}`;
        return super.get<AttendanceModel>(url);
    }

    getAttendancesDataByEmployeeId(employeeId: string, currentDate: string): Promise<HttpResponse<AttendanceModel>> {
        let url = `/Attendance/GetByEmployeeIdAndDate?employeeid=` + `${employeeId}` + `&currentDate=` + `${currentDate}`;
        return super.getResponse<AttendanceModel>(url);
    }

    update(entity: AttendanceModel): Promise<void> {
        var path = `/Attendance/${entity.id}`;
        return this.put(path, entity);
    }

    create(entity: AttendanceModel): Promise<void> {
        var path = `/Attendance/`;
        return this.post(path, entity);
    }

    getAttedanceRecordsListByEmployeeId(employeeId: string): Promise<HttpResponse<any>> {
        let url = `/DailyAttendanceSummary/GetByEmployeeId?employeeid=` + `${employeeId}`;
        return super.getResponse<any>(url);
    }

    getSalaryOverviewData(employeeId: string, date: string): Promise<HttpResponse<any>> {
        let url = `/DailyAttendanceSummary/GetSalaryOverviewData?employeeid=` + `${employeeId}` + `&date=` + `${date}`;
        return super.getResponse<any>(url);
    }

    modifyAttendanceData(entity: AttendanceModel): Promise<void> {
        var path = `/DailyAttendanceSummary/ModifyAttendanceData/`;
        return this.put(path, entity);
    }
}
