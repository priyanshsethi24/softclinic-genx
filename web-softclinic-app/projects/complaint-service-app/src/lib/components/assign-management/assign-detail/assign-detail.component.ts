import { Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ComplaintService } from '../../../services/complaint.service';
import { SharedService } from '../../../services/shared.service';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import Swal from 'sweetalert2';
import moment from 'moment';
import { ConfirmationDialogComponent } from '../../shared/confirmation-dialog/confirmation-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { FileItem } from '../../../models/file-manager-model';

@Component({
  selector: 'complaint-assign-detail',
  templateUrl: './assign-detail.component.html',
  styleUrls: ['./assign-detail.component.css']
})
export class AssignDetailComponent implements OnInit {
  assignForm: FormGroup;
  submitted = false;

  locationList: any = [];
  jobTypeList: any = [];
  priorityList: any = [];
  technicianList: any = [];
  statusList: any = [];
  complaintId = '';
  assignId = '';
  item: any = {};
  jobPriorityIdList: any = [];
  uploadedFiles: any[] = [];
  files: File[] = [];
  fileItem: FileItem = new FileItem();
  oldFileSize: any = [];
  file64Detail: any = [];


  constructor(
    private fb: FormBuilder,
    private router: Router,
    public commonmethod: CommonMethod,
    private complaintService: ComplaintService,
    private sharedService: SharedService,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private dialog: MatDialog,
    private sanitizer: DomSanitizer
  ) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.cdk-overlay-container .cdk-overlay-pane')) return;
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save();
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  ngOnInit(): void {
    this.complaintId = this.route.snapshot.paramMap.get("complaintId") || "";
    this.assignId = this.route.snapshot.paramMap.get("assignId") || "";
    this.initForm();
    this.getDropdownData();
  }

  initForm() {
    // Get current local date and time in YYYY-MM-DDTHH:mm format
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const currentDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;

    this.assignForm = this.fb.group({
      complaintId: ['', Validators.required],
      complaintCode: ['', Validators.required],
      complaintDate: ['', Validators.required],
      assignedId: [''],
      assetId: ['', Validators.required],
      assetCode: [''],
      assetName: ['', Validators.required],
      locationId: ['', Validators.required],
      complaintPriority: ['', Validators.required],
      jobCode: [''],
      jobType: ['', Validators.required],
      jobPriorityId: ['', Validators.required],
      jobScheduledVisit: [currentDateTime, Validators.required],
      assignmentScheduledVisit: [currentDateTime, Validators.required],
      technicianId: ['', Validators.required],
      assignmentStatusId: ['', Validators.required],
      remarks: [''],
    });

    // Set current date time to item object as well
    this.item.jobScheduledVisit = currentDateTime;
    this.item.assignmentScheduledVisit = currentDateTime;
  }

  getDropdownData() {
    ['jobCode', 'complaintPriority', 'complaintDate', 'complaintCode', 'assetName', 'assetCode', 'locationId'].forEach(key => {
      this.assignForm.get(key)?.disable({ emitEvent: false });
    });
    const getLocationList = this.sharedService.getLocationLists("locationTypeId eq 'SPECIFICAREA'", "id,name,displayName,code")
    const getTechnician = this.sharedService.getTechnicianlist();
    const staticGeneralMaster = this.sharedService.getStaticgeneralmasterlistbyIds(
      ['eab6f474-baef-469c-8d30-40f1e93adb6d',//job type
        'b260a7b9-3c78-4942-8fd7-80a8d3477479', // priority
        'dc136b34-ebf0-445d-93e2-4453c524204e' // status
      ])
    Promise.all([
      getLocationList,
      getTechnician,
      staticGeneralMaster
    ])
      .then(
        ([
          locationList,
          technicianList,
          staticGeneralMasterList
        ]: any) => {
          this.locationList = locationList?.value || [];
          this.technicianList = technicianList || [];
          this.jobTypeList = staticGeneralMasterList[0]?.staticGeneralMaster || [];
          this.jobPriorityIdList = staticGeneralMasterList[1]?.staticGeneralMaster || [];
          this.statusList = staticGeneralMasterList[2]?.staticGeneralMaster || [];
        }).catch(res => {
        });

    if (this.complaintId) {
      this.getComplaintById();
    } else {
      this.getComplaintAssignmentById()
    }
  }

  getComplaintById() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    this.complaintService.getComplaintById(this.complaintId).then((response: any) => {
      this.item = response.body;

      // Combine complaintDate and complaintTime - handle date format conversion
      let complaintDateTime = '';
      if (this.item?.complaintDate && this.item?.complaintTime) {
        const date = new Date(this.item.complaintDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const time = this.item.complaintTime.substring(0, 5);
        complaintDateTime = `${day}-${month}-${year}T${time}`;
      }
      this.item.complaintCode = this.item?.code;
      this.assignForm.patchValue({
        complaintId: this.item?.id,
        complaintCode: this.item?.code,
        complaintDate: complaintDateTime,
        complaintPriority: this.item?.priority,
        assetId: this.item?.assetId,
        assignedId: this.item?.assignedId
      });
      this.getAssetById(this.item?.assetId);
    }).catch(error => {
      Swal.close();
    });
  }

  getAssetById(assetId) {
    this.sharedService
      .getAssetRegistrationById(assetId)
      .then(async (res) => {
        const assetDetail = {
          assetName: res?.body?.assetName,
          assetCode: res?.body?.code,
          locationId: res?.body?.locationId,
        }
        this.item = { ...this.item, assetDetail };
        this.assignForm.patchValue(assetDetail);
        ['jobCode', 'complaintPriority', 'complaintDate', 'complaintCode', 'assetName', 'assetCode', 'locationId'].forEach(key => {
          this.assignForm.get(key)?.disable({ emitEvent: false });
        });
        Swal.close();
      }).catch(error => {
        Swal.close();
      });
  }

  getComplaintAssignmentById() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    this.complaintService.getComplaintAssignmentById(this.assignId).then((response: any) => {
      this.item = response.body;
      this.item.jobCode = response.body?.code;
      Swal.close();
      // Combine complaintDate and complaintTime - handle date format conversion
      let complaintDateTime = '';
      if (this.item?.complaintDate) {
        const date = new Date(this.item.complaintDate);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const time = date.toTimeString().slice(0, 8); // HH:mm:ss
        complaintDateTime = `${day}-${month}-${year}T${time}`;
      }
      this.assignForm.patchValue({
        ...this.item,
        complaintDate: complaintDateTime,
      });
      if (response?.body?.uploadedFiles?.length > 0) {
        this.uploadedFiles = response?.body?.uploadedFiles[0]?.fileList || [];
        this.uploadedFiles = this.uploadedFiles.map(file => {
          return {
            ...file,
            filesize: Number(file.filesize)
          };
        });
      }
    }).catch(error => {
      Swal.close();
    });
  }

  onSelectionChange(event: any, fieldtext: string) {
    // Handle selection changes
  }

  onTextValueChange(field: any) {
    // Handle text value changes
  }

  onDateSelect(datevalue: any, field: string) {
    // Handle date selection
  }

  save() {
    console.log(this.assignForm)
    this.submitted = true;
    if (this.assignForm.invalid) {
      this.assignForm.markAllAsTouched();
      return;
    }
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    let payload = this.assignForm.getRawValue();
    payload.assignmentScheduledVisit = this.getDateTimeFormate(payload?.assignmentScheduledVisit);
    payload.jobScheduledVisit = this.getDateTimeFormate(payload?.jobScheduledVisit);
    // Convert complaintDate from DD-MM-YYYYTHH:mm to YYYY-MM-DDTHH:mm
    if (payload?.complaintDate) {
      const [datePart, timePart] = payload.complaintDate.split('T');
      const [day, month, year] = datePart.split('-');
      payload.complaintDate = `${year}-${month}-${day}T${timePart}:00`;
    }
    payload.uploadedFiles = this.uploadedFiles;
    if (this.assignId) {
      this.updateComplaintService(payload)
    } else {
      this.createComplaintService(payload);
    }
  }

  getDateTimeFormate(date) {
    const momentDate = ((moment as any).default || moment)(
      date,
      ["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD", moment.ISO_8601],
      true
    );
    if (momentDate.isValid()) {
      date = momentDate.utc(true).toISOString();
    }
    return date;
  }

  createComplaintService(payload) {
    delete payload.jobCode;
    payload.jobId = '';
    this.complaintService.createComplaintAssign(payload).then(res => {
      Swal.close();
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.SaveMsg")
      );
      this.router.navigate(["complaintmanagement/assign-management"]);
    }).catch(error => {
      Swal.close();
    })
  }

  updateComplaintService(payload) {
    delete payload.jobCode;
    this.complaintService.updateComplaintAssign(payload, this.assignId).then(res => {
      Swal.close();
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.UpdateMsg")
      );
      this.router.navigate(["complaintmanagement/assign-management"]);
    }).catch(error => {
      Swal.close();
    })
  }

  clearForm() {
    this.assignForm.reset();
    this.submitted = false;
  }

  onBackClick() {
    if (this.assignId) {
      this.router.navigate(["complaintmanagement/assign-management"]);
    } else {
      this.router.navigate(['/complaintmanagement/assign-management']);
    }
  }

  onChange(event, type) {
  }

  onFileUpload(event: any) {
    // const files = event.target.files;
    // if (files && files.length > 0) {
    //   for (let i = 0; i < files.length; i++) {
    //     const file = files[i];
    //     this.uploadedFiles.push({
    //       name: file.name,
    //       size: file.size,
    //       type: file.type,
    //       file: file,
    //     });
    //   }
    // }
    // event.target.value = "";

    let filesList: FileList = event.target.files;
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
          this.files.push(file);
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
      this.fileItem.type = files.type
    };
    reader.readAsDataURL(file);
  }

  _handleReaderLoaded(e) {
    if (!this.uploadedFiles) this.uploadedFiles = [];

    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.fileItem.imgbase64 = base64result;
    let fileItem = new FileItem();
    fileItem.fileName = this.fileItem.fileName;
    fileItem.filePath = this.fileItem.filePath;
    fileItem.imgbase64 = base64result;
    fileItem.fileSize = this.fileItem.fileSize;
    fileItem.type = this.fileItem.type;
    this.uploadedFiles.push(fileItem);
    this.oldFileSize.push(fileItem);
  }

  viewFile(index: number) {
    const file = this.uploadedFiles[index];
    let filePath = file?.filePath;
    filePath = filePath.replace(/^.*base64,/, "");
    const base64Data = file?.imgbase64 || filePath;
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters?.length);
    for (let i = 0; i < byteCharacters?.length; i++) {
      byteNumbers[i] = byteCharacters?.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: file?.type });
    const url = URL.createObjectURL(blob);

    if (file?.type?.startsWith("image/")) {
      this.dialog.open(ConfirmationDialogComponent, {
        width: "80%",
        maxWidth: "800px",
        data: {
          title: file?.fileName,
          message: "",
          imageUrl: this.sanitizer?.bypassSecurityTrustUrl(url),
          confirmText: "Close",
          cancelText: "",
        },
      });
    } else if (file?.type === "application/pdf") {
      window.open(url, "_blank");
    } else {
      this.formValidationService.showFailerToast(
        "Preview not available for this file type",
      );
    }
  }

  downloadFile(index: number) {
    const file = this.uploadedFiles[index];
    let filePath = file?.filePath;
    filePath = filePath.replace(/^.*base64,/, "");
    const base64Data = file?.imgbase64 || filePath;
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: file.type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file?.fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  deleteFile(file: any, index: number) {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: "400px",
      data: {
        title: "Delete File",
        message: `Are you sure you want to delete "${this.uploadedFiles[index]?.fileName}"?`,
        confirmText: "Delete",
        cancelText: "Cancel",
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.uploadedFiles.splice(index, 1);
        if (file?.id) {
          this.deleteFileById(file?.id)
        } else {
          this.formValidationService.showSuccessToast(
            "File deleted successfully",
          );
        }
      }
    });
  }

  deleteFileById(id) {
    this.complaintService.deleteFileById(id).then(res => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.DeleteFileMsgSuccess")
      );
    }).catch(err => {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.DeleteFileMsg")
      );
    })
  }
}
