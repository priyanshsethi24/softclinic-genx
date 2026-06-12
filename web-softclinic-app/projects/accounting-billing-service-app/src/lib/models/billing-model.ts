import { EntityModel, Filter, VisitEntryModel } from "pck-general-components";

export class BillingModel extends EntityModel {
  patientId: string;
  patientName: string;
  facilityId: string;
  storeId: string;
  fromDate: Date;
  toDate: Date;
  visitType: string;
  statusType: string;
  invoiceType: string;
  preparedby: string;
  userId: any;
  consultentdoctorname: string;
  orderNumber?: string;
}
export enum StatusType {
  "S1",
  "S2",
}
export enum VisitType {
  "V1",
  "V2",
}

export class BillingMainList {
  filter: Filter;
  Status: string;
  visitEntriesList: any;
  OrderNumber?: string;
  organizationName?: string;
}

export class BillingListModel {
  patientId: string;
  facilityId: string;
  visitType: string;
  statusType: string;
  appointmentIdRefId: string;
  departmentId: string;
  clinicId: string;
  serviceId: string;
  createdAt: any;
  code: string;
  doctorId: string;
  patientTrackingId: string;
  patientTrackingName: string;
}

export class patientEligibility {
  eligibilityType: number = 1;
  organisationId: string;
  organisationName: string;
}
