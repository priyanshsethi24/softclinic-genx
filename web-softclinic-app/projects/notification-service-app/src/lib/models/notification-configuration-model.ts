import { EntityModel } from 'pck-general-components';

export class NotificationConfigurationModel extends EntityModel {
    //checked
    isEmail: boolean;
    isSms: boolean;
    isWhatsapp: boolean;
    emailType: string;
    whatsappType: string;
    routeTransectional: string;
    routePromotional: string;
    routeOtp: string;
}
