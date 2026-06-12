import { EntityModel } from "pck-general-components";

export class VisitManagementListingModel extends EntityModel {
  visitId: string;
  complaintRef: string;
  technicianName: string;
  jobType: string;
  scheduledFor: Date | string;
  priority: string;
  status: string;
  assignedByName: string;
}
