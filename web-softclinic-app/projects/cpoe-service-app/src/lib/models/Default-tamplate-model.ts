import { EntityModel } from "pck-general-components";



export class DefaultTemplateModel extends EntityModel {
    moduleName: string;
    templateName: string;
    templateData: any;
    isDefault: boolean = false;
    appoinmentid: string;
    orderStatus: string;
    template: string;
    userId: string;
    doctorId: string;
    IsSpouse: boolean = false;
    facilityId: string;
}