import { EntityModel } from 'pck-general-components';

export class TemplateSettingModel extends EntityModel {
    sendVia: string;
    notifiers: string;
    templateId: string;
    category: string;
    subCategory: string;
    statusType: string;
    status: string;
    templateSettingDetails: any;
    emailFlag: boolean;
    smsFlag: boolean;
    whatsappFlag: boolean;
    webFlag: boolean;
    notificationFor: string;
}

export class TemplateSettingDetails {
    id: string;
    sendVia: string;
    setting: string;
    status: string;
    emailFlag: boolean;
    smsFlag: boolean;
    whatsappFlag: boolean;
    webFlag: boolean;
    notificationFor: string;
    templateNotifiers: TemplateNotifiers[];
}

export class TemplateNotifiers {
    id: string;
    name: string;
    value: string;
    templateSettingDetailId: string;
}

export class NotificationToDetailModel {
    name: string;
    value: string;
}

export class TemplateAccordionFlag {
    emailFlag: boolean;
    smsFlag: boolean;
    whatsappFlag: boolean;
    webFlag: boolean;
}