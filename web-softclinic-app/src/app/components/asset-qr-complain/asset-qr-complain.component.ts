import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormGroupName, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedService } from '../../Service/shared.service';
import Swal from 'sweetalert2';
import moment from 'moment';
import { DatePipe } from '@angular/common';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { ConfirmationDialogComponent } from '../complaint-shared/confirmation-dialog/confirmation-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-asset-qr-complain',
  templateUrl: './asset-qr-complain.component.html',
  styleUrls: ['./asset-qr-complain.component.sass']
})
export class AssetQRComplainComponent implements OnInit {
  complaintForm: FormGroup;
  item: any = {};
  assetDetail: any = {};
  complaintCategoryList: any = [];
  uploadedFiles: any[] = [];
  files: File[] = [];
  fileItem: FileItem = new FileItem();
  // fileItem: any;
  oldFileSize: any = [];
  file64Detail: any = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private sharedService: SharedService,
    private router: Router,
    private datePipe: DatePipe,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private dialog: MatDialog,
    private sanitizer: DomSanitizer
  ) {
  }

  ngOnInit(): void {
    this.assetDetail.assetId = this.route.snapshot.paramMap.get("assetId") || "";
    this.route.queryParams.subscribe(params => {
      this.assetDetail.assetName = params['assetName'];
      this.assetDetail.assetCode = params['code'];
      this.assetDetail.tenantId = params['id'];
    });
    this.initForm();
    this.getCategory();
    // Set current date and time as defaults
  }

  initForm() {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0] + 'T00:00:00';
    const currentTime = now.toTimeString().split(' ')[0].substring(0, 5);
    const displayDate = this.converDateToISO(currentDate);

    this.complaintForm =
      this.fb.group({
        assetId: [this.assetDetail?.assetId, Validators.required],
        assetName: [{ value: this.assetDetail?.assetName, disabled: true }],
        assetCode: [{ value: this.assetDetail?.assetCode, disabled: true }],
        complaintCategoryId: [''],
        complaintDate: [{ value: displayDate, disabled: true }, Validators.required],
        complaintTime: [{ value: currentTime, disabled: true }, Validators.required],
        complaintStatus: [{ value: 'OPEN', disabled: true }],
        problemDate: [displayDate, Validators.required],
        problemTime: [currentTime, Validators.required],
        createdByName: ['', Validators.required],
        createdByMobile: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
        description: ['', Validators.required]
      });

    this.item = {
      ...this.assetDetail,
      complaintDate: displayDate,
      complaintTime: currentTime,
      problemDate: displayDate,
      problemTime: currentTime,
      complaintStatus: 'OPEN'
    };

    // Set the form control value after initialization
    setTimeout(() => {
      this.complaintForm.get('problemDate')?.setValue(displayDate);
    }, 100);

    console.log('form value==>', this.complaintForm.getRawValue());
  }

  converDateToISO(dateStr: string) {
    if (dateStr) {
      const momentDate = ((moment as any).default || moment)(dateStr);
      if (momentDate.isValid()) {
        return momentDate.format("DD/MM/YYYY");
      }
    }
    return dateStr;
  }

  convertToYYYYMMDD(dateStr: string): string {
    if (dateStr) {
      const momentDate = ((moment as any).default || moment)(dateStr, ['DD/MM/YYYY', 'YYYY-MM-DD']);
      if (momentDate.isValid()) {
        return momentDate.format('YYYY-MM-DD');
      }
    }
    return dateStr;
  }

  convertToISO8601(dateTimeStr: string): string {
    if (dateTimeStr) {
      const momentDate = ((moment as any).default || moment)(dateTimeStr, ['DD/MM/YYYY HH:mm:ss', 'YYYY-MM-DD HH:mm:ss', 'YYYY-MM-DDTHH:mm:ss']);
      if (momentDate.isValid()) {
        return momentDate.utc().toISOString();
      }
    }
    return dateTimeStr;
  }

  getCategory() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    this.sharedService.getComplainCategory().then(res => {
      this.complaintCategoryList = res;
      Swal.close();
    }).catch(error => {
      Swal.close();
    })
  }

  // Helper methods for template validation
  isMobileFieldInvalid(): boolean {
    const control = this.complaintForm.get('createdByMobile');
    return !!(control && control.invalid && control.touched);
  }

  // hasMobileRequiredError(): boolean {
  //   const control = this.complaintForm.get('createdByMobile');
  //   return !!(control && control.errors && control.errors['required']);
  // }

  hasMobilePatternError(): boolean {
    const control = this.complaintForm.get('createdByMobile');
    return !!(control && control.errors && control.errors['pattern']);
  }

  onDateSelect(event: any, fieldName: string) {
    this.complaintForm.get(fieldName)?.setValue(event);
  }

  onSelectionChange(event: any, fieldtext: string) {
    // Handle selection changes
  }

  onChange(event: any, fieldName: string) {
    this.complaintForm.get(fieldName)?.setValue(event.target.value);
  }

  onFileUpload(event: any) {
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
    // const file = this.uploadedFiles[index];
    // const url = URL.createObjectURL(file.file);
    // window.open(url, '_blank');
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
        this.formValidationService.showSuccessToast(
          "File deleted successfully",
        );
      }
    });
  }

  clearForm() {
    this.complaintForm.reset();
    this.uploadedFiles = [];
    this.ngOnInit(); // Reset to default values
  }

  save() {
    if (this.complaintForm.invalid) {
      this.complaintForm.markAllAsTouched();
      return;
    }
    const formData = {
      ...this.complaintForm.value,
      attachments: this.uploadedFiles
    }
    console.log('Form Data:', formData);
    this.createComplain();
  }

  createComplain() {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    const problemDateTime = this.convertToISO8601(`${this.complaintForm.value.problemDate}T${this.complaintForm.value.problemTime}:00`);
    const payload = this.complaintForm.getRawValue();
    payload.uploadedFiles = this.uploadedFiles;

    // Convert dates to YYYY-MM-DD format
    if (payload.complaintDate) {
      payload.complaintDate = this.convertToYYYYMMDD(payload.complaintDate);
    }
    if (payload.problemDate) {
      payload.problemDate = this.convertToYYYYMMDD(payload.problemDate);
    }
    payload.assignedId = '00000000-0000-0000-0000-000000000000';
    payload.problemAt = problemDateTime;
    this.sharedService.ceateComplain(this.assetDetail?.tenantId, payload).then(res => {
      Swal.close();
      // Swal.fire({
      //   title: 'Success!',
      //   text: 'Complaint created successfully',
      //   icon: 'success',
      //   confirmButtonText: 'OK'
      // }).then(() => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.SaveMsg")
      );
      const baseUrl = window.location.origin;
      console.log('Navigating to: ==================>>>', `${baseUrl}`);
      this.router.navigate([`/AssetDetail/${this.assetDetail.assetId}`]);
      // });
    }).catch(error => {
      Swal.close();
      Swal.fire({
        title: 'Error!',
        text: 'Failed to create complaint. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    })
  }

  onBackClick() {
    this.router.navigate([`/AssetDetail/${this.assetDetail?.assetId}`]);
    console.log('Back clicked');
  }
}

export class FileItem {
  filePath: any;
  displayName: string;
  fileName: string;
  imgbase64: string;
  fileSize: any;
  type: string
}