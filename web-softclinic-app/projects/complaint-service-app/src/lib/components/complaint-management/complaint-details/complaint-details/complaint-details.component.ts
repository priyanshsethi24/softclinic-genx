import { Component, HostListener, OnInit } from "@angular/core";
import { FormBuilder, FormControl, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import {
  CommonDropdownModel,
  FormValidationService,
  ResourceTranslationService,
} from "pck-general-components";
import { SharedService } from "../../../../services/shared.service";
import { ComplaintService } from "../../../../services/complaint.service";
import { MatDialog } from "@angular/material/dialog";
import { ConfirmationDialogComponent } from "../../../shared/confirmation-dialog/confirmation-dialog.component";
import { FileItem } from '../../../../models/file-manager-model';
import { DomSanitizer } from '@angular/platform-browser';


@Component({
  selector: "maintenance-complaint-details",
  templateUrl: "./complaint-details.component.html",
  styleUrls: ["./complaint-details.component.css"],
})
export class ComplaintDetailsComponent implements OnInit {
  formGroup: FormGroup;
  complaintId: string = "";
  isView: boolean = false;
  categoryData: CommonDropdownModel[] = [];
  statusData: CommonDropdownModel[] = [];
  slaStatusData: CommonDropdownModel[] = [];
  employeeData: CommonDropdownModel[] = [];
  assetId: string = "";
  assetDTO: any = {
    name: "",
    id: "",
    displayName: "",
    code: "",
  };
  uploadedFiles: any[] = [];
  technicianlistData: any[] = [];
  employeelistData: any[] = [];
  files: File[] = [];
  fileItem: FileItem = new FileItem();
  oldFileSize: any = [];


  constructor(
    private router: Router,
    private activeRoute: ActivatedRoute,
    private sharedService: SharedService,
    private complaintService: ComplaintService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private dialog: MatDialog,
    private sanitizer: DomSanitizer,
  ) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.cdk-overlay-container .cdk-overlay-pane')) return;
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      this.onSave();
    } else if (event.code === 'Escape') {
      event.preventDefault();
      this.onCancel();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onCancel();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyF') {
      event.preventDefault();
      const searchInput = document.querySelector('asset-info-search input[type="search"]') as HTMLInputElement;
      if (searchInput) { searchInput.focus(); searchInput.select(); }
    }
  }

  async ngOnInit() {
    this.bindFormGroup();
    await this.loadMasterData();
    this.employeeList();
    if (this.activeRoute.snapshot.params["id"]) {
      this.complaintId = this.activeRoute.snapshot.params["id"];
      await this.loadComplaintData();
    }
  }

  bindFormGroup() {
    const now = new Date();
    const currentDate = now.toISOString().split("T")[0];
    const currentTime = now.toTimeString().split(" ")[0].substring(0, 5);

    this.formGroup = new FormGroup({
      assetSearch: new FormControl(""),
      complaintCode: new FormControl({
        value: "Auto Generated",
        disabled: true,
      }),
      complaintDate: new FormControl(currentDate, Validators.required),
      complaintTime: new FormControl(currentTime, Validators.required),
      complaintCategory: new FormControl("", Validators.required),
      priority: new FormControl("Medium"),
      complaintStatus: new FormControl(""),
      slaStatus: new FormControl(""),
      assignedTo: new FormControl("InHouse"),
      selectName: new FormControl(""),
      problemDate: new FormControl(""),
      problemTime: new FormControl(""),
      description: new FormControl(""),
      attachments: new FormControl(""),
      createdByName: new FormControl('', Validators.required),
      createdByMobile: new FormControl('', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]),
    });
  }

  async loadMasterData() {
    try {
      // Fetch enums from API
      this.categoryData =
        await this.complaintService.getComplaintCategoryEnum();
      this.slaStatusData = await this.complaintService.getSlaStatusEnum();
      this.statusData = await this.complaintService.getComplaintStatusEnum();

      // Use name as displayName if displayName is empty
      this.categoryData.forEach(
        (item) =>
          (item.displayName = item.displayName?.trim() || item.name || item.id),
      );
      this.slaStatusData.forEach(
        (item) =>
          (item.displayName = item.displayName?.trim() || item.name || item.id),
      );
      this.statusData.forEach(
        (item) =>
          (item.displayName = item.displayName?.trim() || item.name || item.id),
      );
    } catch (error) {
      console.error("Error loading master data:", error);
      // Fallback to static data if API fails
    }
  }

  async loadComplaintData() {
    try {
      const response = await this.complaintService.getComplaintById(this.complaintId);
      const data = response.body;

      if (data && data.assetId) {
        this.assetId = data.assetId;

        const statusEnum = this.statusData.find(s => s.displayName === data.complaintStatus);
        const complaintStatusId = statusEnum ? statusEnum.id : data.complaintStatus;

        this.formGroup.patchValue({
          complaintCode: data.code || 'Auto Generated',
          complaintDate: data.complaintDate?.split('T')[0] || '',
          complaintTime: data.complaintTime || '',
          complaintCategory: data.complaintCategoryId || '',
          priority: data.priority || 'Medium',
          complaintStatus: complaintStatusId || '',
          slaStatus: data.slaStatusId || '',
          assignedTo: data.assignedTo || 'InHouse',
          selectName: data.assignedId || '',
          problemDate: data.problemAt?.split('T')[0] || '',
          problemTime: data.problemAt?.split('T')[1]?.substring(0, 5) || '',
          description: data.description || '',
          createdByName: data?.createdByName,
          createdByMobile: data?.createdByMobile,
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
      }
    } catch (error) {
      console.error('Error loading complaint data:', error);
      this.formValidationService.showFailerToast('Failed to load complaint data');
    }
  }

  onSave() {
    if (this.formGroup.invalid) {
      this.formValidationService.showFailerToast(
        "Please fill all required fields",
      );
      return;
    }

    const formValue = this.formGroup.getRawValue();
    const problemDateTime =
      formValue.problemDate && formValue.problemTime
        ? `${formValue.problemDate}T${formValue.problemTime}:00.000Z`
        : null;

    const payload = {
      assetId: this.assetDTO?.id || null,
      complaintCode: 0,
      complaintDate: formValue.complaintDate,
      complaintTime: formValue.complaintTime,
      complaintCategoryId: formValue.complaintCategory,
      priority: formValue.priority,
      complaintStatus: formValue.complaintStatus,
      slaStatusId: formValue.slaStatus,
      assignedTo: formValue.assignedTo,
      assignedId: formValue.selectName || null,
      problemAt: problemDateTime,
      description: formValue.description,
      createdByName: formValue.createdByName,
      createdByMobile: formValue.createdByMobile,
      uploadedFiles: this.uploadedFiles || []
    };
    const savePromise = this.complaintId
      ? this.complaintService.updateComplaint(this.complaintId, payload)
      : this.complaintService.createComplaint(payload);

    savePromise
      .then(() => {
        this.formValidationService.showSuccessToast(
          this.complaintId
            ? "Complaint updated successfully"
            : "Complaint registered successfully",
        );
        this.onCancel();
      })
      .catch((error) => {
        this.formValidationService.showFailerToast(
          this.complaintId
            ? "Failed to update complaint"
            : "Failed to register complaint",
        );
        console.error(error);
      });
  }

  onCancel() {
    this.router.navigate(["complaintmanagement/list"]);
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
          this.deleteFileById(file?.id);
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

  CallBackVehicleInfo(assetInfo: any) {
    this.assetDTO = assetInfo;
    if (this.assetDTO?.id) {
      console.log("Selected Asset:", this.assetDTO);
    }
  }

  async employeeList() {
    try {
      const response: any = await this.sharedService.fetchOdata("", "");
      // const response2: any = await this.sharedService.getTechnicianlist();
      await this.sharedService.getTechnicianlist().then((response: any) => {
        this.technicianlistData = response;
      });

      if (response && Array.isArray(response.value)) {
        this.employeelistData = response.value;
        console.log("API call data:", this.employeelistData); // Log after setting data
      } else {
        console.error("API response structure is not as expected:", response);
      }
    } catch (error) {
      console.error("Error fetching employee list:", error); // Log any errors that occur
    }
  }
}
