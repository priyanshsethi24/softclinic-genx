export class IPSettingModel {
    id: string;
    code: string;
    name: string;
    status: string;
    ipListing: ipListing[];
}

export class ipListing {
    id: string;
    srNo: number;
    ipAddress: string;
}
