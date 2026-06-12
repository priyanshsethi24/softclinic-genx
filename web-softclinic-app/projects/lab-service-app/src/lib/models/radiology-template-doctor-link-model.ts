import { EntityModel } from 'pck-general-components';

export class radiologyTemplateDoctorLinkModel extends EntityModel {
    content: string;
    sectionId: string;
    serviceId: string;
    serviceName: string;
    doctorId: string;
    facilityId: string;
    templateDetails: TemplateDetail[];
}

export class TemplateDetail {
    templateId: string;
    templateName: any;
    isDefault: any = "No"; // Can be "Yes" or "No"
}