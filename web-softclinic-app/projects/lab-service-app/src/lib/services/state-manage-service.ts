import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'  // Available app-wide
})
export class StateService {
    private reportData: any;

    setReportData(data: any) {
        this.reportData = data;
    }

    getReportData() {
        return this.reportData;
    }
}