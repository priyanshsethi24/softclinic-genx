import { EntityModel } from 'pck-general-components';

export class CommunicationSetting extends EntityModel {
    type: string;
    communicationType: string = 'SystemDefault';
    url: string;
    apiKey: string;
    appId: string;
    facilityId: string;
}