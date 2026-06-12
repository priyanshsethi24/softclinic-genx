import { EntityModel } from 'pck-general-components';
import { GenericSmsModel } from './generic-sms-model';

export class NotificationModel extends EntityModel {
    //checked
    emailChecked: boolean;
    smsChecked: boolean;
    whatsappChecked: boolean;
    webChecked: boolean;
    customJson: any;
    type: string;
}

export class jsonModel {
    type: string;
    customJson: string;
    status: string;
}

export class EmailModel {
    server: string;
    port: string;
    user: string;
    token: string;
    password: string;
    type: string;
    typeName: string;
    from: string;
    fromToName: string;
    name: string;
    displayName: string;
    iseditmode: boolean;
    isEnableSsl: boolean = false;
}
export class SmsModel {
    provider: string;
    providerName: string;
    userName: string;
    senderId: string;
    apiKey: string;
    url: string;
    route: string;
    routeName: string;
    password: string;
    countryCode: string;
    iseditmode: boolean;
    genericSmsDetails: GenericSmsModel;
}
export class WhatsappModel {
    businessAccountNumber: string;
    apiKey: string;
    appName: string;
    iseditmode: boolean;
}
export class WebModel {
    messagingSenderId: string;
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    appId: string;
    measurementId: string;
    iseditmode: boolean;
}
