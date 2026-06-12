import { Injectable } from "@angular/core";

export class FileManagerModel {
  id: string;
  name: string;
  employeeId: string;
  fileName: string;
  description: string;
  fileType: string;
  filePath: any;
  filebase64: string;
  fileList: FileItem[];
  createdAt: Date;
  group: string;
  fileSize: any;
  facilityId: string;
}

export class FileItem {
  filePath: any;
  displayName: string;
  fileName: string;
  imgbase64: string;
  fileSize: any;
  fileType: string;
  group: string;
  description: string;
}

@Injectable()
export class PrintImage {
  filebase64Class: string = "";
}
