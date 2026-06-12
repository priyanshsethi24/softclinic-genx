import { EntityModel } from 'pck-general-components';

export class InventoryNotificationConfigurationModel extends EntityModel {
    id: string;
    facilityId: string;
    whatsapp: boolean = false;
    sms: boolean = false;
    email: boolean = false;
    status: string = "ACTIVE";
    days = 90;
    smsEmployeesId: any;
    whatsappEmployeesId: any;
    emailEmployeesId: any;
}