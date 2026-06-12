import { Time } from '@angular/common';
import { EntityModel, OrderdetailModel } from 'pck-general-components';

export class vitalSgnRecordingModel extends EntityModel {
    vitalSignChartName: string = "";
    facilityId: string;
    patientId: string;
    appointmentId: string;
    doctorId: string;
    doctorName: string;
    orderAmount: number;
    firstName: string;
    middleName: string;
    dob: Date;
    gender: string;
    motherCrNo: string;
    mobileNo: string;
    address: string;
    imagePath: any;
    visitTypeId: string;
    visitNumberId: string = "";
    detail: string;
    moduleName: string;
    orderDate: any;
    orderTime: any;
    filterSearchData: string;
    orderStatus: string;
    appointmentDate: any;
    age: any;
    code: any;
    lastName: string;
    orderdetails: OrderdetailModel[];
    patientcode: string;
    AgeCalculate: string;

}

export class displayGridData {
    id: string;
    code: string;
    moduleId: string;
    moduleName: string;
    mainmoduleName: string;
    detail: string;
    status: string;
    otherDetail: string;
    taperingDose: string;
    doctorId: string;
    deleteflag: number;
    doctorName: string;
    visitNumberId: string;
    orderStatus: string;
}

export declare class CommonDropdownWithCodeModel {
    id: string;
    name: string;
    code: string;
    displayName: string;
}

export interface OrderViewerTreeData {
    name: string,
    id: string,
    children: OrderViewerTreeData[];
    hasChild?: boolean;
    expanded?: boolean;
    isLoading?: boolean;
}

