import { EntityModel } from 'pck-general-components';

export class ProviderModel extends EntityModel {
    setting: any;
    type: string;
    host: string;
    port: string;
    user: string;
    from: string;
    provider: string;
    userName: string;
    senderId: string;
    apiKey: string;
    url: string;
    route: string;
}

export class jsonModel {
    id: string;
    type: string;
    setting: string;
}

export class EmailProviderModel {
    host: string;
    port: string;
    user: string;
    password: string;
    from: string;
    status: string;
    checked: boolean;
}
export class SmsProviderModel {
    provider: string;
    userName: string;
    senderId: string;
    apiKey: string;
    url: string;
    route: string;
    status: string;
    checked: boolean;
}