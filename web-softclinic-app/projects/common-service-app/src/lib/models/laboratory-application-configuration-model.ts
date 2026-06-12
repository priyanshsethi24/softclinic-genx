import { EntityModel } from 'pck-general-components';

export class LaboratoryApplicationConfigurationModel extends EntityModel {
    facilityId: string;
    packingSleepGeneration: boolean = true;
    externalPatientLabTest: boolean = false;
    specimenNumberGeneration: boolean = true;
    sampleCollectionLabelPrint: boolean = true;
    sampleSending: boolean = false;
    sampleRecollectionProcess: boolean = false;
    sampleProcess: boolean = false;
    status: string = "ACTIVE";
    sampleCollectionType: string = 'SOURCE';
}