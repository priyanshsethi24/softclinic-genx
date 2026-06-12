import { EntityModel } from 'pck-general-components';

export class radiologyTemplateServiceLinkModel extends EntityModel {
    content: string;
    sectionId: string;
    serviceId: string;
    serviceName: string;
    templateDetails: TemplateDetail[];
    facilityId: string;
}

export class TemplateDetail {
    templateId: string;
    templateName: any;
    isDefault: any = "No"; // Can be "Yes" or "No"
}