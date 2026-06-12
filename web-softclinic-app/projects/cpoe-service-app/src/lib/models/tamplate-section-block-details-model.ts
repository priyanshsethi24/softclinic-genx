
import { EntityModel } from 'pck-general-components';
import { TemplatesectionModel } from './templatesection-model';
export class TamplateSectionBlockDetailsModel extends EntityModel {
    id: string;
    soapnotesId: string;
    listOfValueId: number;
    code: string;
    sectionblockPortletname: string;
    customizedSectionname: string;
    multipleColumninrow: boolean;
    ismandatorySigntamplate: boolean;
    srno: number;
    templateSection: TemplatesectionModel;
    sequence: number;
    isSyncPortlet: boolean;
    expPDFMOBSequence: number;
}
