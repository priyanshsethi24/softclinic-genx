import { AfterViewInit, Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { RadiologyRequisitionModel } from '../../../../models/radiology-requisition-model';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonDropdownModel, CommonMethod, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { SharedService } from '../../../../services/shared.service';
import { RadiologyRequisitionService } from '../../../../services/radiology-requisition-service';
import { RejectedResponse } from 'pck-api';
import { ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { StateService } from '../../../../services/state-manage-service';

@Component({
  selector: 'lab-radiology-requisition-report',
  templateUrl: './radiology-requisition-report.component.html',
  styleUrls: ['./radiology-requisition-report.component.scss']
})
export class RadiologyRequisitionReportComponent implements OnInit, AfterViewInit {
  @ViewChild('doctorDDL', { static: false }) public doctorDataComponent: MatSelectComponent;
  @ViewChild('templateDDL', { static: false }) public templateDataComponent: MatSelectComponent;
  @Input() item: RadiologyRequisitionModel;
  primaryConsultantData: CommonDropdownModel[] = [];
  @Output() closeModal = new EventEmitter<any>();
  certify: boolean = false;
  userId = this.common.getTokenValue("UserId");
  status: any;
  enable: boolean = false;
  maxFileSizeMB: number = 15;
  isFileUploaded: boolean = false;
  errorMessage: string = "";
  result = new RadiologyRequisitionModel();
  fileSelected = false;
  selectedFileName: string = 'Choose file';
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    sanitize: false,
    height: '15rem',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    toolbarHiddenButtons: [
      ['insertImage', 'insertVideo']  // Hide these two buttons
    ]
  };
  data: RadiologyRequisitionModel[] = [];
  formGroup = new FormGroup({
    Doctor: new FormControl(),
    templateId: new FormControl(null)
  });
  isModalOpen: boolean = false;
  numRows: any = 1;
  imageHeight: number = 150;
  imageWidth: number = 150;
  isImageModalOpen = false;
  selectedImageIndex: number = 0;
  zoomLevel: number = 1;
  serviceId: any;
  fileData = {
    imageSettings: {
      height: this.imageHeight,
      width: this.imageWidth,
      rows: this.numRows
    },
    files: []
  };
  templateData: CommonDropdownModel[] = [];

  fileDataArray: Array<{ filename: string, fileType: string, fileData: string, fileStatus: string, fileSize: number }> = [];
  originalFileDataArray: Array<{ filename: string, fileType: string, fileData: string, fileStatus: string, fileSize: number }> = [];

  constructor(private sharedService: SharedService,
    private radiologyService: RadiologyRequisitionService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private location: Location,
    public common: CommonMethod,
    public stateService: StateService) {
  }

  ngOnInit(): void {
    if(!this.item) {
      this.item = new RadiologyRequisitionModel();
    }
    const storedItem = this.stateService.getReportData();
    this.item.doctorId = JSON.parse(localStorage.getItem('service'))?.doctorId;
    this.getTemplateData(this.item.doctorId);

    this.sharedService.geConsultingDoctorList().then((response: any) => {
      setTimeout(() => {
        if (this.doctorDataComponent) {
          this.doctorDataComponent.setDataSource(response);
        }
        this.syncReportSelectsFromModel();
      }, 0);
    });
    if(!this.item) {
      this.item = new RadiologyRequisitionModel();
      this.item.status = "ACTIVE";
      this.item.code = "Auto generated";
    }

    var id = this.item.id;
    if(this.item.radiologyStatus === "RESULTCERTIFIED") {
      this.certify = true;
    } else {
      this.certify = false;
    }

    this.activatedRoute.params.subscribe((params) => {
      var id = params["id"];
      this.status = params["value"];
      if(this.status === "RESULTCERTIFIED") {
        this.enable = true;
      } else {
        this.enable = false;
      }
      if(id) {
        this.radiologyService.getRadiology(id).then((responseRadiology) => {
          this.item = responseRadiology;
          this.item.radiologyStatus = this.status;
          setTimeout(() => this.syncReportSelectsFromModel(), 0);
          this.getTemplateData(this.item.doctorId);

          if(this.item.fileData && this.item.fileData.files) {
            this.fileSelected = true;
            this.fileDataArray = this.item.fileData.files.map(file => {
              let base64Only = file.fileData;
              if (base64Only.startsWith('data:image/')) {
                base64Only = base64Only.substring(base64Only.indexOf(',') + 1);
              }
              return {
                ...file,
                fileData: base64Only
              };
            });

            if(this.item.fileData.imageSettings) {
              this.imageHeight = this.item.fileData.imageSettings.height || this.imageHeight;
              this.imageWidth = this.item.fileData.imageSettings.width || this.imageWidth;
              this.numRows = this.item.fileData.imageSettings.rows || this.numRows;
            }
          }
          else {
            this.fileSelected = false; // No files → disable settings button
          }
        });
      } else {
        this.item = new RadiologyRequisitionModel();
        this.item.status = "ACTIVE";
        setTimeout(() => this.syncReportSelectsFromModel(), 0);
      }
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.syncReportSelectsFromModel(), 0);
  }

  /** With fControl, mat-select shows the FormControl value — keep it aligned with the model after async loads. */
  private syncReportSelectsFromModel(): void {
    const emptyGuid = '00000000-0000-0000-0000-000000000000';
    let doctorId = this.item?.doctorId ?? null;
    let templateId = this.item?.templateId ?? null;
    if (doctorId === emptyGuid) {
      doctorId = null;
    }
    if (templateId === emptyGuid) {
      templateId = null;
    }
    this.formGroup.get('Doctor')?.patchValue(doctorId, { emitEvent: false });
    this.formGroup.get('templateId')?.patchValue(templateId, { emitEvent: false });
    if (this.doctorDataComponent) {
      this.doctorDataComponent.selected = doctorId;
    }
    if (this.templateDataComponent) {
      this.templateDataComponent.selected = templateId;
    }
  }


  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save();
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.item = new RadiologyRequisitionModel();
    this.backToList();
  }

  private backToList() {
    // this.closeModal.emit();
    this.location.back();
  }

  selecprimaryConsultant(id) {
    this.item.doctorId = id;
    this.formGroup.get('Doctor')?.patchValue(id ?? null, { emitEvent: false });
    if (this.doctorDataComponent) {
      this.doctorDataComponent.selected = id ?? null;
    }
    this.getTemplateData(id);
  }

  getTemplateData(doctorId) {
    if(!this.serviceId) {
      this.serviceId = JSON.parse(localStorage.getItem('service')).serviceId ? JSON.parse(localStorage.getItem('service')).serviceId : '';
    }

    this.radiologyService.getRadiologyTemplateData(this.serviceId, doctorId).then(async (responseRadiology) => {
      const templateDetails = responseRadiology || [];
      const templateDetailsArray = templateDetails.flatMap(template => { template.templateDetails = template.templateDetails || []; return template.templateDetails; });
      const templateIds = [...new Set(templateDetailsArray.map(x => x.templateId).filter(id => !!id))];
      const templateMap: { [key: string]: string } = {};
      if(templateIds.length > 0) {
        const templateFilter = templateIds.map(id => `id eq ${id}`).join(' or ');
        const templateResponse: any = await this.sharedService.fetchTemplatedataServices(templateFilter, 'id,templateName');
        if(templateResponse?.value) {
          this.templateData = templateResponse.value.map((t: any) => ({
            id: t.id,
            name: t.templateName,
            displayName: t.templateName
          }));
          setTimeout(() => this.syncReportSelectsFromModel(), 0);
        } else {
          console.log("No templates found in response");
        }
      } else {
        this.templateData = [];
        this.item.resultData = '';
        console.log("No templateIds found");
      }
    }, (rejected: RejectedResponse) => {
      this.formValidationService.BindServerErrors(this.formGroup, rejected);
    });
  }

  selectTemplateData(id) {
    this.item.templateId = id;
    this.formGroup.get('templateId')?.patchValue(id ?? null, { emitEvent: false });
    if (this.templateDataComponent) {
      this.templateDataComponent.selected = id ?? null;
    }
    this.radiologyService.getRadiologyTemplateMastersLinkData(id).then((response) => {
      if(response) {
        const response1 = response;
        this.item.resultData = response1.content;
      }
    });
  }

  handleInputChange(fileList) {
    const files = fileList;
    const maxFileSizeMB = 15;
    let uploadedFilesCount = 0;
    let totalFiles = files.length;

    this.formValidationService.showSuccessToast("Wait!! Files are uploading...");

    for(let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileSizeMB = file.size / (1024 * 1024);

      if(fileSizeMB > maxFileSizeMB) {
        this.isFileUploaded = false;
        this.errorMessage = `File size exceeds 15MB limit. Selected file size: ${fileSizeMB.toFixed(2)} MB`;
        alert(this.errorMessage);
        return;
      }

      const reader = new FileReader();
      reader.onloadstart = () => {
        this.isFileUploaded = false;
      };

      reader.onloadend = () => {
        uploadedFilesCount++;

        if(uploadedFilesCount === totalFiles) {
          this.formValidationService.showSuccessToast("All files uploaded successfully!");
          this.isFileUploaded = true;
        }
      };

      reader.onload = () => {
        const base64Data = reader.result as string;
        const base64Content = base64Data.split(',')[1];
        const existingIndex = this.fileDataArray.findIndex(f => f.filename === file.name);

        if(existingIndex !== -1) {
          if (this.isOriginalFile(file.name)) {
            this.fileDataArray[existingIndex].fileData = base64Content;
            this.fileDataArray[existingIndex].fileStatus = 'updated';
          } else {
            this.fileDataArray[existingIndex].fileData = base64Content;
          }
          this.fileDataArray[existingIndex].fileSize = Math.round(file.size / 1024);
        } else {
          this.fileDataArray.push({
            filename: file.name,
            fileType: file.type,
            fileData: base64Content,
            fileStatus: 'active',
            fileSize: Math.round(file.size / 1024)
          });
        }
        this.fileData.files = [...this.fileDataArray];
      };

      reader.onerror = () => {
        this.isFileUploaded = false;
      };

      reader.readAsDataURL(file);
    }
  }

  isOriginalFile(filename: string): boolean {
    return this.originalFileDataArray?.some(f => f.filename === filename);
  }

  public picked(event: Event) {
    const input = event.target as HTMLInputElement;
    const fileList = input.files;

    if(fileList && fileList.length > 0) {
      this.handleInputChange(fileList);
      this.fileSelected = true;
    } else {
      this.fileSelected = false;
      this.fileDataArray = [];
      // this.updateFileLabel();
    }
  }

  _handleReaderLoaded(file, e) {
    let reader = e.target;
    const base64Result = reader.result.substr(reader.result.indexOf(",") + 1);
    // Save the file information
    const fileData = {
      filename: file.name,
      fileType: file.type,
      fileData: base64Result,
      fileStatus: "active",
      fileSize: Math.round(file.size / 1024) // File size in KB
    };

    // Push the file data into the array
    this.fileDataArray.push(fileData);
    this.fileData.files = [...this.fileDataArray];
  }


  private updateFileLabel() {
    const labelElement = document.getElementById('fileLabel');
    const fileInput = document.getElementById('uploadchequefield') as HTMLInputElement;

    if (!labelElement || !fileInput) return;

    // Only count active and updated files for label
    const visibleFiles = this.fileDataArray.filter(f => f.fileStatus !== 'deleted');

    if(visibleFiles.length === 0) {
      labelElement.textContent = 'Choose file';
      this.selectedFileName = 'Choose file';
      fileInput.value = '';
      this.fileSelected = false;
    } else if(visibleFiles.length === 1) {
      labelElement.textContent = visibleFiles[0].filename;
      this.selectedFileName = visibleFiles[0].filename;
      this.fileSelected = true;
    } else {
      labelElement.textContent = `${visibleFiles[0].filename} + ${visibleFiles.length - 1} more`;
      this.selectedFileName = labelElement.textContent;
      this.fileSelected = true;
    }
  }

  getImageSrc(data: string, fileType: string): string {
    if (!data) return '';
    if (data.startsWith('data:image/')) return data; // already in correct format
    return `data:${fileType};base64,${data}`;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.fileData.files = this.fileDataArray.filter(f => f.fileStatus !== 'deleted');

    this.item.fileData = this.fileData;
    this.fileData.imageSettings = {
      height: this.imageHeight,
      width: this.imageWidth,
      rows: this.numRows
    };
    this.item
    if(this.item.radiologyStatus === "RESULTCERTIFIED") {
      this.item.certifyDateTime = new Date();
      this.item.certifyUserId = this.userId;
    }
    if(this.formGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }
    if(this.item.id) {
      this.radiologyService.update(this.item).then((response) => {
        if(response.radiologyStatus === "RESULTCERTIFIED") {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.CertifiedMsg")
          );
        } else {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
        }
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    } else {
      this.radiologyService.create(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        }
      );
    }
  }

  openSettingsModal() {
    this.isModalOpen = true;
  }

  stopPropagation(event: any) {
    event.stopPropagation();
  }

  closeSettingsModal(event: any) {
    this.isModalOpen = false;
  }

  openModal(index: number) {
    this.selectedImageIndex = index;
    this.zoomLevel = 1;
    this.isImageModalOpen = true;
  }

  closeImageModal() {
    this.isImageModalOpen = false;
  }

  selectImage(index: number) {
    this.selectedImageIndex = index;
  }

  saveSettings() {
    console.log(`Rows: ${this.numRows}, Image Height: ${this.imageHeight}px, Image Width: ${this.imageWidth}px`);
    this.fileData.imageSettings = {
      height: this.imageHeight,
      width: this.imageWidth,
      rows: this.numRows
    };
    this.closeSettingsModal(null); // Close modal after saving settings
  }

  deleteImage(index: number, event: Event) {
    event.stopPropagation();
    const file = this.fileDataArray[index];
    if (this.isOriginalFile(file.filename)) {
      this.fileDataArray[index].fileStatus = 'deleted';
    } else {
      this.fileDataArray.splice(index, 1);
    }
    if (this.fileDataArray.every(f => f.fileStatus === 'deleted')) {
      this.clearFileSelection();
    }
    this.fileData.files = [...this.fileDataArray];
    //  this.updateFileLabel();
  }

  clearFileSelection() {
    this.selectedFileName = 'Choose file';
    this.fileSelected = false;
    const fileInput = document.getElementById('uploadchequefield') as HTMLInputElement;
    if(fileInput) {
      fileInput.value = '';
    }
  }

  ngOnDestroy() {
    sessionStorage.removeItem('reportData');
    localStorage.removeItem('serviceId');
  }
}
