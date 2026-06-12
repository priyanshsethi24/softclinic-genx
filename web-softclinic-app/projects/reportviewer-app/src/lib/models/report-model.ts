import { EntityModel, Filter } from 'pck-general-components';

export class MISReportModel extends EntityModel {
    id: string;
    code: string;
    name: string;
    tenantId: string;
    moduleId: string;
    moduleName: string;
    reportType: string;
    chartRow: string;
    chartColumn: string;
    reportName: string;
    //filters: filterItems[];
    filters: filterDataModel = new filterDataModel();
    fields: any;
    fieldData: any;
}
export class filterDataModel {
    id: string;
    period: string;
    periodName: string;
    page: number;
    perPage: number;
    fromDate: any;
    fromDateShow: any;
    toDate: any;
    toDateShow: any;
    filterChildData: filterChildData[];
}
export class filterChildData {
    id: string;
    filterType: string;
    filterTypeName: string;
    filterField: string;
    fieldName: string;
    fieldTableName: string;
    operatorType: string;
    operatorTypeName: string;
    fieldValue: string;
    directEdit: number;
    iseditmode: boolean;
}