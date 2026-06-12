import { CommonDropdownModel, EntityModel } from 'pck-general-components';

export class displayGridData {
    srNo: number;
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
    displayStatus: string;
    sigText: string;
    reqdate: any;
    orderAmount: any;
}

export class CommonDropdownWithCodeModel extends CommonDropdownModel {
    code: string;
    isFavourite: boolean = true;
    favouriteModel: string;
    shortName: string;
    isColor: boolean = false;
    isFav: boolean = false;
    isDrug: boolean = false;
    serviceGroupName: string;
    serviceTypeName: string;
}

export interface OrderViewerTreeData {
    name: string,
    id: string,
    children: OrderViewerTreeData[];
    hasChild?: boolean;
    expanded?: boolean;
    isLoading?: boolean;
}

