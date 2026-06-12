import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  OnInit,
  ViewChild,
} from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import moment from "moment";
import { ConfirmationDialogComponent } from "../../shared/confirmation-dialog/confirmation-dialog.component";
import { FormValidationService, ResourceTranslationService } from "pck-general-components";
import { MatRadioGroup } from "@angular/material/radio";
import { ActivatedRoute, Router } from "@angular/router";
import { VisitService } from '../../../services/visit.service';
import { ComplaintService } from '../../../services/complaint.service';
import Swal from 'sweetalert2';
import { SharedService } from '../../../services/shared.service';
import { FileItem } from '../../../models/file-manager-model';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: "complaint-visit-details",
  templateUrl: "./visit-details.component.html",
  styleUrls: ["./visit-details.component.css"],
})
export class VisitDetailsComponent implements OnInit {
  @ViewChild(MatRadioGroup) nextVisitRadio!: MatRadioGroup;

  VisitDetailsFormGroup!: FormGroup;

  technicianList: any = [];
  statusList: any = [];
  // estimateTypeList: any = [];
  estimateTypeList: any = [
    { id: "HOURS", displayName: "Hours" },
    { id: "MINUTES", displayName: "Minutes" },
  ];
  uploadedFiles: any[] = [];
  startDate = "";
  nextVisitDate = "";
  endDate = "";
  workdescription = "";
  technicianRemark = "";
  showNextVisitRequiredContext = false;
  today = moment().format("DD/MM/YYYY");
  visitEndDateError = "";
  visitId = 123;
  assignId = '';
  visitDetailId = '';
  item: any = {
    code: 'Auto Generated'
  };
  complaintAssingDetail: any;
  files: File[] = [];
  fileItem: FileItem = new FileItem();
  oldFileSize: any = [];


  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private formValidationService: FormValidationService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute,
    private visitService: VisitService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private complaintService: ComplaintService,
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
    this.assignId = this.route.snapshot.paramMap.get("assignId") || "";
    this.visitDetailId = this.route.snapshot.paramMap.get("visitDetailId") || "";
    this.initForm();
    this.getDropdownData();
    this.UpdateNextVisitFieldValidation();
  }

  initForm() {
    this.VisitDetailsFormGroup = this.fb.group({
      complaintId: [''],
      complaintCode: [''],
      assetId: ['',],
      assetCode: [''],
      assetName: [''],
      assignmentId: [''],
      Code: ['Auto Generated'],
      currentVisitStatus: [null],
      technicianName: [null],
      visitStartDate: [null],
      visitStartTime: [null],
      visitEndDate: [null],
      visitEndTime: [null],
      workDescription: [null],
      technicianRemark: [null],
      nextVisitRequired: ["no", Validators.required],
      nextVisitDate: [null],
      nextVisitTime: [null],
      estimateCost: [null],
      estimateDuration: [null],
      durationUnit: ['HOURS'],
      // complaintAssignmentId: [''], 
    });
  }

  ngAfterViewInit(): void {
    this.nextVisitRadio.value = "no";

    this.VisitDetailsFormGroup.patchValue({
      visitStartDate: this.today,
      visitStartTime: moment(new Date()).format("HH:mm"),
    });

    this.VisitDetailsFormGroup.get("visitStartDate")?.valueChanges.subscribe(
      (startDate) => {
        if (startDate) {
          const visitEndDateDateControl =
            this.VisitDetailsFormGroup.get("visitEndDate");
          const endDate = visitEndDateDateControl?.value;
          visitEndDateDateControl?.setValue(startDate);
        }
      },
    );

    this.VisitDetailsFormGroup.get("visitEndDate")?.valueChanges.subscribe(
      (endDate) => {
        const startDate =
          this.VisitDetailsFormGroup.get("visitStartDate")?.value;
        if (endDate && startDate) {
          const start = moment(startDate, "DD/MM/YYYY");
          const end = moment(endDate, "DD/MM/YYYY");

          if (end.isBefore(start, "day")) {
            this.visitEndDateError =
              "Visit end date cannot be before visit start date";
            this.cdr.detectChanges();
          } else {
            this.visitEndDateError = null;
            this.cdr.detectChanges();
          }
        }
      },
    );

    this.cdr.detectChanges();
  }

  getDropdownData() {
    const getTechnician = this.sharedService.getTechnicianlist();
    const staticGeneralMaster = this.sharedService.getStaticgeneralmasterlistbyIds(
      [
        'dc136b34-ebf0-445d-93e2-4453c524204e' // status
      ])
    Promise.all([
      getTechnician,
      staticGeneralMaster
    ])
      .then(
        ([
          technicianList,
          staticGeneralMasterList
        ]: any) => {
          this.technicianList = technicianList || [];
          this.statusList = staticGeneralMasterList[0]?.staticGeneralMaster || [];
        }).catch(res => {
        });

    // this.estimateTypeList = [
    //   { id: "HOURS", displayName: "Hours" },
    //   { id: "MINUTES", displayName: "Minutes" },
    // ];

    if (this.assignId) {
      this.getComplaintAssignById()
    } else {
      this.getVisitDeatilById()
    }
  }

  getComplaintAssignById() {
    this.complaintService.getComplaintAssignmentById(this.assignId).then(res => {
      this.complaintAssingDetail = res?.body;
      const formValue = {
        complaintId: res?.body?.complaintId,
        complaintCode: res?.body?.complaintCode,
        assetId: res?.body?.assetId,
        assetCode: res?.body?.assetCode,
        assetName: res?.body?.assetName,
        technicianName: res?.body?.technicianId,
        currentVisitStatus: res?.body?.assignmentStatusId,
        assignmentId: this.assignId
      }
      this.VisitDetailsFormGroup.patchValue(formValue);
      ['complaintCode', 'assetCode', 'assetName'].forEach(key => {
        this.VisitDetailsFormGroup.get(key)?.disable({ emitEvent: false });
      });

    }).catch(err => {
    })
  }

  getVisitDeatilById() {
    this.visitService.getVisitDeatilById(this.visitDetailId).then(res => {
      this.item = res?.body;
      this.item.nextVisitRequired = this.item.nextVisitRequired ? 'yes' : 'no';
      this.VisitDetailsFormGroup.patchValue(this.item);
      ['complaintCode', 'assetCode', 'assetName'].forEach(key => {
        this.VisitDetailsFormGroup.get(key)?.disable({ emitEvent: false });
      });
      if (res?.body?.uploadedFiles?.length > 0) {
        this.uploadedFiles = res?.body?.uploadedFiles[0]?.fileList || [];
        this.uploadedFiles = this.uploadedFiles.map(file => {
          return {
            ...file,
            filesize: Number(file.filesize)
          };
        });
      }
    }).catch(err => {

    })
  }

  onTextAreaValueChange(e) { }
  onTextValueChange(e) { }

  onNextVisitSelection(event) {
    this.VisitDetailsFormGroup.get("nextVisitRequired")?.setValue(event?.value);
    if (event.value === "yes") {
      this.showNextVisitRequiredContext = true;
    } else {
      this.showNextVisitRequiredContext = false;
    }

    this.UpdateNextVisitFieldValidation();
  }

  save() {
    if (this.VisitDetailsFormGroup.invalid) {
      this.formValidationService.showFailerToast(
        "Please fill all required fields",
      );
      return;
    }

    if (this.visitEndDateError) {
      this.formValidationService.showFailerToast(
        "Please select valid visit end date",
      );
      return;
    }

    // const payload = this.VisitDetailsFormGroup.getRawValue();
    let payload = this.VisitDetailsFormGroup.getRawValue();
    payload.visitStartDate = this.getDateTimeFormate(payload?.visitStartDate);
    payload.visitEndDate = this.getDateTimeFormate(payload?.visitEndDate);
    payload.nextVisitDate = this.getDateTimeFormate(payload?.nextVisitDate);
    payload.nextVisitRequired = payload.nextVisitRequired == 'yes' ? true : false;
    payload.uploadedFiles = this.uploadedFiles;
    if (this.visitDetailId) {
      this.updateVisitDeatil(payload)
    } else {
      this.createVisitDeatil(payload)
    }
  }

  updateVisitDeatil(payload) {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });
    payload = { ...this.item, ...payload };
    delete payload.Code;
    payload.code = this.item?.code;

    this.visitService.updateVisitDetail(payload, this.visitDetailId).then(res => {
      Swal.close();
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.UpdateMsg")
      );
      this.router.navigate(["complaintmanagement/visit-management"]);
    }).catch(error => {
      Swal.close();
    })
  }

  createVisitDeatil(payload) {
    Swal.fire({
      title: "Loading...",
      allowOutsideClick: false,
      showCancelButton: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    this.visitService.createVisitDeatil(payload).then((res: any) => {
      this.savevisitDetail(res?.id);
    }).catch(error => {
      Swal.close();
    })
  }

  savevisitDetail(visitDetailId) {
    const payload = {
      ...this.complaintAssingDetail,
      id: this.assignId,
      visitDetailId: visitDetailId,
    }
    this.complaintService.updateComplaintAssign(payload, this.assignId).then(res => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("Common.SaveMsg")
      );
      this.router.navigate(["complaintmanagement/visit-management"]);
      Swal.close();
    }).catch(error => {
      Swal.close();
    })
  }

  onBackClick() {
    this.router.navigate(["complaintmanagement/visit-management"]);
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
    fileItem.type = this.fileItem.type,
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
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: file.type });
    const url = URL.createObjectURL(blob);

    if (file.type.startsWith("image/")) {
      this.dialog.open(ConfirmationDialogComponent, {
        width: "80%",
        maxWidth: "800px",
        data: {
          title: file.fileName,
          message: "",
          imageUrl: this.sanitizer.bypassSecurityTrustUrl(url),
          confirmText: "Close",
          cancelText: "",
        },
      });
    } else if (file.type === "application/pdf") {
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

  UpdateNextVisitFieldValidation() {
    if (this.showNextVisitRequiredContext) {
      this.VisitDetailsFormGroup.get("nextVisitDate")?.setValidators([
        Validators.required,
      ]);

      this.VisitDetailsFormGroup.get("nextVisitTime")?.setValidators([
        Validators.required,
      ]);
    } else {
      this.VisitDetailsFormGroup.get("nextVisitDate")?.clearValidators();
      this.VisitDetailsFormGroup.get("nextVisitTime")?.clearValidators();
    }

    this.VisitDetailsFormGroup.get(
      "nextVisitDate",
    )?.updateValueAndValidity();
    this.VisitDetailsFormGroup.get(
      "nextVisitTime",
    )?.updateValueAndValidity();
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
}
