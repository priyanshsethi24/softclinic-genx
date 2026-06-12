import { EntityModel } from 'pck-general-components';

export class radiologyTemplateMasterModel extends EntityModel {
    templateName: string;
    code: string;
    content: string;
    sectionId: string;
    status: string;
    name: string;
}