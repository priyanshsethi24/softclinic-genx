import { Injectable } from "@angular/core";

export class FileManagerListModel {
  id: string;
  name: string;
  patientId: string;
  fileName: string;
  description: string;
  fileType: string;
  filePath: any;
  filebase64: string;
  fileList: FileItem[];
  createdAt: any;
  patientName: string;
  group: string;
  displayDate: any;
}
export class FileItem {
  filePath: any;
  displayName: string;
  fileName: string;
  imgbase64: string;
}

@Injectable()
export class PrintImage {
  filebase64Class: string = "";
}
