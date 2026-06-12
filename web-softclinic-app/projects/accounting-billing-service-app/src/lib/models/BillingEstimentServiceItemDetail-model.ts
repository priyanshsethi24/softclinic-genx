export class BillingEstimentServiceItemDetail {
    id: string;
    tenant_id: string;
    serviceId: string;
    serviceName: string;
    serviceGroupId: string;
    serviceGroupName: string;
    serviceDate: any;
    quantity: number;
    price: number;
    amount: number;
    freetextFlag: boolean;
    freetextValue: string;
    serviceDoctorName: string;
    serviceDoctorId: string;
    isAddedService: boolean;
    orderingConsultantId: string;
    isChargeable: boolean;
    isServiceDisable: boolean = false;
    investigationId: string;
    srNo:number;
}
