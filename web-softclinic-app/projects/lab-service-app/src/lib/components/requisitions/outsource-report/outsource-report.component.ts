import { Component, HostListener, OnInit, ViewChild, ElementRef } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { FileItem, FileManagerModel } from "../../../models/file-manager-model";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { DomSanitizer, SafeUrl } from "@angular/platform-browser";
import { RequisitionsEntryService } from "../../../services/requisitions-entry-service";
import { SharedService } from "../../../services/shared.service";
import { RejectedResponse } from "pck-api";
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';

@Component({
  selector: "lab-outsource-report",
  templateUrl: "./outsource-report.component.html",
  styleUrls: ["./outsource-report.component.scss"],
})
export class OutsourceReportComponent implements OnInit {
  @ViewChild("previewModal", { static: true }) previewModal: ElementRef;
  id: string;
  sampleNumber: string;
  files: File[] = [];
  fileItem: FileItem = new FileItem();
  item: FileManagerModel = new FileManagerModel();
  oldFileSize: any = [];
  isUploading: boolean = false;
  selectedPatientId: string = null;
  detail: any = {};
  patientList: any = [];
  ganderdata: any = [];
  departmentData: any = [];
  facilityData: any = [];
  clinicData: any = [];
  uploadedFiles: any[] = [];
  previewFile: SafeUrl = null;
  previewFileType: string = null;
  isSubmit = false;

  constructor(
    private activatedRoute: ActivatedRoute,
    public formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private requisitionsEntryService: RequisitionsEntryService,
    private sharedservice: SharedService,
    public common: CommonMethod,
    public modalService: NgbModal,
    public sanitizer: DomSanitizer,
    private router: Router,
  ) { }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe(async (params) => {
      this.id = params["id"];
      this.sampleNumber = params["SampleNumber"];
      if (this.id) {
        await this.EditDataMapping(this.id, this.sampleNumber);
      }
    });
  }

  private async EditDataMapping(id: string, sampleNumber: string) {
    await this.requisitionsEntryService
      .getrequisitionentry(id)
      .then(async (response: any) => {
        var pateintIds = response.patientId;
        this.selectedPatientId = pateintIds;
        await this.EditMasterData(pateintIds)
          .then(() => {
            const patientName = this.patientList.find(
              (x) => x.id === response.patientId
            );
            if (patientName) {
              response.name = patientName.displayName;
              response.code = patientName.code;
              const genderId = this.ganderdata.find(
                (x) => x.id === patientName.gender
              );
              if (genderId) {
                response.gender = genderId.displayName;
              } else {
                response.gender = "";
              }
              if (patientName.dob) {
                response.AgeCalculate = this.common.CalculateAgeGender(
                  patientName.dob,
                  response.gender
                );
              }
            }
            const facility = this.facilityData.find(
              (x) => x.id === response.facilityId
            );
            if (facility) {
              if (facility.displayName)
                response.facilityName = facility.displayName;
              else response.facilityName = facility.name;
            } else {
              response.facilityName = "";
            }
            if (
              response.departmentId != "00000000-0000-0000-0000-000000000000"
            ) {
              const department = this.departmentData.find(
                (x) => x.id === response.departmentId
              );
              if (department) {
                if (department.displayName)
                  response.departmentName = department.displayName;
                else response.departmentName = department.name;
              } else {
                response.departmentName = "";
              }
            }
            if (response.clinicId != "00000000-0000-0000-0000-000000000000") {
              const clinic = this.clinicData.find(
                (x) => x.id === response.clinicId
              );
              if (clinic) {
                if (clinic.displayName)
                  response.clinicName = clinic.displayName;
                else response.clinicName = clinic.name;
              } else {
                response.clinicName = "";
              }
            }
            // if (!this.isLabConfigBasic) {
            //   response.requisitionorderEntryDtl =
            //     response.requisitionorderEntryDtl.filter(
            //       (x) => x.code == sampleNumber
            //     );
            // }

            this.detail = response;
            // this.item.dtlSampleNumber = sampleNumber;
            // this.item.resultRemark ??= "";
          })
          .then(() => {
            // if (
            //   this.item.requisitionorderEntryDtl.filter(
            //     (x) => x.profileId != "00000000-0000-0000-0000-000000000000"
            //   )?.length > 0
            // ) {
            //   var profileId = new Set(
            //     this.item.requisitionorderEntryDtl.map((x) => x.profileId)
            //   );
            //   var ids = Array.from(profileId);
            //   this.sharedservice
            //     .getAllInvestigationListDistinct(ids)
            //     .then((res) => {
            //       this.profileData = res;
            //       console.log("this.profileData", this.profileData);
            //     });
            // }
          });
      });
  }

  private EditMasterData(pateintId: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getPatientListDistinct(pateintId),
        this.sharedservice.fetch_Enum_From_PatientService("Gender"),
        this.sharedservice.getDepartmentList("", ""),
        this.sharedservice.getFacilityList("", ""),
        this.sharedservice.getClinicList("", ""),
      ]).then(function (response: any) {
        current.patientList = response[0];
        current.ganderdata = response[1];
        current.departmentData = response[2].value;
        current.facilityData = response[3].value;
        current.clinicData = response[4].value;
        resolve();
      });
    });
  }

  public picked(event) {
    let filesList: FileList = event.addedFiles;

    if (filesList.length > 0) {
      for (let index = 0; index < filesList.length; index++) {
        const file: File = filesList[index];
        const fsize = filesList[index].size;
        const files = Math.round(fsize / 1024);
        // this.oldFileSize.push(files);
        if (filesList[index].name.length >= 220) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.filenamelong")
          );
        } else if (files >= 50000) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.fileallowed")
          );
        } else {
          this.files.push(event.addedFiles[index]);
          this.handleInputChange(file); //turn into base64
        }
      }
    }
  }

  handleInputChange(files: File) {
    var file = files;
    var reader = new FileReader();
    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {
      this.fileItem.filePath = reader.result;
      this.fileItem.fileName = files.name;
      this.fileItem.fileSize = Math.round(files.size / 1024);
    };
    reader.readAsDataURL(file);
  }
  _handleReaderLoaded(e) {
    if (!this.item.fileList) this.item.fileList = [];

    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.fileItem.imgbase64 = base64result;
    let fileItem = new FileItem();
    fileItem.fileName = this.fileItem.fileName;
    fileItem.filePath = this.fileItem.filePath;
    fileItem.imgbase64 = base64result;
    fileItem.fileSize = this.fileItem.fileSize;
    this.item.fileList.push(fileItem);
    this.oldFileSize.push(fileItem);
  }

  onRemove(event) {
    this.files.splice(this.files.indexOf(event), 1);
    this.item.fileList.splice(this.files.indexOf(event), 1);
  }

  fileUpload(event, isSaveNext?: boolean) {
    if (this.isUploading) return;
    SwalLoaderUtility.showLoader();
    this.isUploading = true;

    if (!this.item.fileList || this.item.fileList.length === 0) {
      this.isUploading = false;
      this.formValidationService.showFailerToast(
        "Please select files to upload"
      );
      return;
    }
    this.item.patientId = this.selectedPatientId;
    this.sharedservice.fileUpload(this.item).then(
      (response: any) => {
        this.isSubmit = true;
        this.UpdateSendToDetailByRequisitionentryId();
        this.isUploading = false;
        // Store uploaded files from API response
        if (response && response.fileList) {
          this.uploadedFiles = response.fileList;
        }
      },
      (rejected: RejectedResponse) => {
        this.isUploading = false;
        SwalLoaderUtility.hideLoader();
      }
    );
  }

  UpdateSendToDetailByRequisitionentryId() {
    const payload = {
      "requisitionentryId": this.id
    };
    this.requisitionsEntryService.UpdateSendToDetailByRequisitionentryId(payload).then((response: any) => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("showSuccessToast.FileUploaded")
      );
      this.item.fileList = [];
      this.files.splice(0, this.files.length);
      SwalLoaderUtility.hideLoader();
    }).catch((error) => {
      SwalLoaderUtility.hideLoader();
      // this.formValidationService.showFailerToast(error);
    });
  }

  openPreview(file: any) {
    const base64Data = file.imgbase64 || file.filePath;
    const fileName = file.fileName || file.name;

    this.previewFileType = this.getFileType(fileName);

    if (this.previewFileType === 'pdf') {
      // Convert base64 to blob for PDF
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: 'application/pdf' });
      this.previewFile = this.sanitizer.bypassSecurityTrustResourceUrl(URL.createObjectURL(blob));
    } else {
      this.previewFile = this.sanitizer.bypassSecurityTrustResourceUrl(
        `data:${this.getMimeType(this.previewFileType)};base64,${base64Data}`
      );
    }

    this.modalService.open(this.previewModal, { size: 'lg', windowClass: 'fullscreen' });
  }

  getFileType(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(ext)) return 'image';
    if (ext === 'pdf') return 'pdf';
    if (['doc', 'docx'].includes(ext)) return 'doc';
    if (['xls', 'xlsx'].includes(ext)) return 'excel';
    return 'other';
  }

  getMimeType(fileType: string): string {
    const mimeTypes = {
      'image': 'image/jpeg',
      'pdf': 'application/pdf',
      'doc': 'application/msword',
      'excel': 'application/vnd.ms-excel'
    };
    return mimeTypes[fileType] || 'application/octet-stream';
  }

  downloadFile(file: any) {
    const base64Data = file.imgbase64 || file.filePath;
    const fileName = file.fileName || file.name;
    const link = document.createElement('a');
    link.href = `data:application/octet-stream;base64,${base64Data}`;
    link.download = fileName;
    link.click();
  }

  closeModal() {
    this.modalService.dismissAll();
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && (event.key === 'x' || event.key === 'X')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    let labConfig = this.common.getTokenValue("LabConf");
    if (labConfig && labConfig == "BASIC") {
      this.router.navigate(["laboratory/labrequisitions"]);
    } else {
      this.router.navigate(["laboratory/dashboard"]);
    }
  }
}
