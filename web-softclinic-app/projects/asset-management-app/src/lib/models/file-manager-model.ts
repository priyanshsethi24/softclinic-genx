import { Injectable } from "@angular/core";

export class FileManagerModel {
  id: string;
  name: string;
  patientId: string;
  fileName: string;
  description: string;
  fileType: string;
  filePath: any;
  filebase64: string;
  fileList: FileItem[];
  createdAt: Date;
  patientName: string;
  motherCrNo: any;
  group: string;
}
export class PatientInfo {
  patientId: string;
  doctorId: string;
  facilityId: string;
  imagePath: any;
  firstName: string;
  middleName: string;
  lastName: string;
  dob: Date;
  gender: string;
  address: string;
  motherCrNo: string;
  CrNo: string;
  visitTypeId: string;
  visitNumberId: string;
  appointmentId: string;
  mobileNo: string;
  doctorName: string;
}

export class FileItem {
  filePath: any;
  displayName: string;
  fileName: string;
  imgbase64: string;
  fileSize: any;
  type: string
}

@Injectable()
export class PrintImage {
  filebase64Class: string = "";
}
