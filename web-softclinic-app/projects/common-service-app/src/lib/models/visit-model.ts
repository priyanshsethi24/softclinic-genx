import { EntityModel } from "pck-general-components";

export class VisitModel extends EntityModel {
  visitFor: string;
  visitForId: string = "";
  visitType: string;
  visitTypeId: string = "";
  appointmentType: string;
  appointmentTypeId: string = "";
  patientId: string;
  patientName: string;
  facilityId: string;
}
