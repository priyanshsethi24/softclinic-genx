import { EntityModel } from 'pck-general-components';

export class RadiologyRequisitionModel extends EntityModel {
  crNo: string;
  patientName: string;
  admissionId: string;
  invoiceId: string;
  patientInTime: Date;
  patientOutTime: Date;
  investigationId: string;
  sericeGroupId: string;
  serviceId: string;
  facilityId: string;
  entryDateTime: Date;
  certifyDateTime: Date;
  certifyUserId: string;
  deCertifyCount: number;
  lastDecertifyDateTime: Date;
  lastDecertifyUserId: string;
  resultData: string;
  radiologyStatus: string;
  doctorId: string = '';
  doctorName: string;
  base64display: any;
  basestring64: any;
  templateId: any;
  templateName: string;
  content: string;
  fileData: { imageSettings: { height: number; width: number; rows: number; }; files: any[]; };
}