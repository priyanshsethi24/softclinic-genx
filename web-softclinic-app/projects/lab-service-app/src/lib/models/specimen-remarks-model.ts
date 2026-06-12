import { EntityModel } from "pck-general-components";

export class SpecimenRemarksModel extends EntityModel {
    specimenAppointment: string;
    recollectionReschedule: boolean;
    investigationCancellation: boolean;
    comments: string;
    facilityId: string;
}
