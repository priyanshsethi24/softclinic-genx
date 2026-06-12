import { EntityModel } from 'pck-general-components';
import { PortletDetailIp, PortletDetails } from './patient-consultation-soap-notes-model';

export class TemplatesectionModel extends EntityModel {
    sectiontypeContainer: string;
    sectionType: string;
    soapType: string;
    systemDefine: boolean;
    displaySequence: Number;
    portletDetails: PortletDetails;
    portletDetailsIp: PortletDetailIp;
    appointmentId: string;
    carryForwardPevious: boolean = false;
    enableDataView: boolean = false;
    facilityId: string;
}
