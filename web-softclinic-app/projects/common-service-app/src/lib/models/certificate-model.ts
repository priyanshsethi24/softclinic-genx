import { EntityModel } from "pck-general-components";
export class CertificatemasterModel extends EntityModel {
  patientId: string;
  templateId: string;
  headerDetail: string;
  footerDetail: string;
  reportHeaderDetail: string;
  reportFooterDetail: string;
  templateName: string;
  patientName: string;
  certificatedetail: CertificatedetailModel[];
  firstName: string;
  middleName: string;
  dob: Date;
  gender: string;
  CrNo: string;
  mobileNo: string;
  address: string;
  imagePath: any;
}
export class CertificatedetailModel extends EntityModel {

  certificateId: string;
  questionId: string;
  orderBy: number;
  questionDescription: string;
  answer: string;
}

export class certificateMasterData {
  certificateType: string;
  certificateName: string;
  issuedBy: string;
  signatureOfAuthority: string;
  templateEditor: string;
  id: any;
  status: string;
  patientId: string;
  patientType: string;
  visitNumberId: string;
  facilityId: string;
}
