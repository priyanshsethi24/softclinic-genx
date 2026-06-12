import { EntityModel } from 'pck-general-components';
import { MetaDataModel } from './meta-data-model';

export class NotificationTemplateModel extends EntityModel {
    description: string;
    notificationTo: any;
    templateMetadatas: MetaDataModel[];
    eventType: string = "0";
}
export enum EventType {
    'User Change',
    'Patient Registration',
    'Employe Registration'
}
