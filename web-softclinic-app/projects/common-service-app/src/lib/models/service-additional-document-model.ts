import { Time } from '@angular/common';
import { EntityModel } from "pck-general-components";

export class ServiceAdditionalDocumentModel extends EntityModel {
    serviceId: string;
    serviceName: string;
    instructionSheetNo: string;
    documentation: string;
    webLink: string;
    inactivationDate: Date;
    inactivationFromDateTime: Date;
    inactivationFromTime: Time;
    inactivationById: string;
    inactivationRemarks: string;
}
