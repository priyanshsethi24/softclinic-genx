import { EntityModel } from "pck-general-components";

export class AppointmentModel extends EntityModel {
  patientId: string = "";
  patientName: string;
  doctorId: string = "";
  doctorName: string;
  timeSlot: Date;
  facilityId: string;
}
