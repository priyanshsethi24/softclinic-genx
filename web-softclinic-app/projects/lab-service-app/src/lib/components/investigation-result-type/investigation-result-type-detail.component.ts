import { control } from 'pck-general-components';
import { AfterViewInit, Component, ElementRef, EventEmitter, HostListener, Inject, Injectable, Input, NgZone, OnInit, Output, ViewChild } from '@angular/core';
import { InvestigationResultTypeModel } from '../../models/investigation-result-type-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { InvestigationResultTypeService } from '../../services/investigation-result-type-service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormValidationService, ResourceTranslationService, CommonDropdownModel, InlineEditableTableComponent, MatSelectComponent } from 'pck-general-components';
import { RejectedResponse, EnvironmentService } from 'pck-api';
import { SharedService } from '../../services/shared.service';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer } from '@angular/platform-browser';
import { NgxSpinnerService } from 'ngx-spinner';
declare var pdfjsLib: any;

@Component({
  selector: 'lab-investigation-result-type-detail',
  templateUrl: './investigation-result-type-detail.component.html',
  styleUrls: ['./investigation-result-type-detail.component.scss']
})
export class InvestigationResultTypeDetailComponent implements OnInit, AfterViewInit {
  @ViewChild("editorcontent", { static: true }) editorcontent: ElementRef;
  @ViewChild("previewcontent", { static: true }) previewcontent: ElementRef;
  @ViewChild('InvestigationResultTypeDDL') investigationResultTypeDDL: MatSelectComponent;
  @Inject(EnvironmentService) environmentData: EnvironmentService
  @Input() id: string;
  item: InvestigationResultTypeModel;
  @Output() callBackfn: EventEmitter<any> = new EventEmitter<any>();
  // item: InvestigationResultTypeModel = new InvestigationResultTypeModel();
  htmlContent = '';
  selectedFileBLOB: any;
  base64datadoc: any;
  urlservice: any;
  _PDF_DOC: any;
  _CURRENT_PAGE: any;
  _TOTAL_PAGES: any;
  _PAGE_RENDERING_IN_PROGRESS: any = 0;
  _CANVAS: any;
  templateerror: boolean;
  ResultValueDetail: boolean = true;
  isDisabled: boolean = false;
  createTemplateDisable: boolean = true;
  cannedFileRequired: boolean = true;
  disableFilePath: boolean = true;
  disablePreview: boolean = true;
  @Output() closeModal = new EventEmitter<any>();
  async showPDF(pdf_url) {
    this._CANVAS = document.getElementById('pdfcanvas');
    try {
      this._PDF_DOC = await pdfjsLib.getDocument({ url: pdf_url });
    }
    catch(error) {
      alert(error.message);
    }
    this._TOTAL_PAGES = this._PDF_DOC.numPages;
    this.showPage(1);
  }

  // load and render specific page of the PDF
  async showPage(page_no) {
    this._PAGE_RENDERING_IN_PROGRESS = 1;
    this._CURRENT_PAGE = page_no;
    try {
      var page = await this._PDF_DOC.getPage(page_no);
    }
    catch(error) {
      alert(error.message);
    }
    var pdf_original_width = page.getViewport(1).width;
    var scale_required = this._CANVAS.width / pdf_original_width;
    var viewport = page.getViewport(scale_required);
    this._CANVAS.height = viewport.height;
    var render_context = {
      canvasContext: this._CANVAS.getContext('2d'),
      viewport: viewport
    };
    try {
      await page.render(render_context);
    }
    catch(error) {
      alert(error.message);
    }

    this._PAGE_RENDERING_IN_PROGRESS = 0;
  }
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '15rem',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    customClasses: [
      {
        name: 'quote',
        class: 'quote',
      },
      {
        name: 'redText',
        class: 'redText'
      },
      {
        name: 'titleText',
        class: 'titleText',
        tag: 'h1',
      },
    ]
  };
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    Status: new FormControl(null),
    InvestigationResult: new FormControl("", Validators.required),
    CannedFile: new FormControl(null),
    UploadTemplate: new FormControl(null),
    CreateTemplate: new FormControl(null),
    Template: new FormControl(null),
    ////FilePath: new FormControl(null)

  });
  submitted = false;
  module: string = "INVESTIGATION_RESULT_TYPE_VALUE";
  InvestigationResultData: CommonDropdownModel[] = [];

  modalReference: NgbModalRef;

  constructor(private investigationResultTypeService: InvestigationResultTypeService,
    private router: Router,
    private route: ActivatedRoute,
    private SharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    public modalService: NgbModal,
    private sanitizer: DomSanitizer,
    public spinner: NgxSpinnerService,
    private zone: NgZone) { }
  public openTemplate() {
    this.modalReference = this.modalService.open(this.editorcontent, {
      size: "lg",
    });
  }

  saveEditor(event) {
    if(this.item.template) {
      this.modalReference.close();
    }
  }

  public openPreview() {
    this.modalService.open(this.previewcontent, {
      size: "lg",
    });
  }
  get f() {
    return this.formGroup.controls;
  }
  filetype: String;
  filePathUrl: string;
  ngOnInit() {
    this.investigationResultTypeService.fetch_Enum("InvestigationResultType").then((response) => {
      this.InvestigationResultData = response;
      setTimeout(() => this.syncInvestigationResultSelectFromModel(), 0);
    });
    //this.route.params.subscribe((params) => {
    // var id = params["id"];
    this.item = new InvestigationResultTypeModel();
    if(this.id) {
      this.spinner.show('investigationResultSpinner');
      this.investigationResultTypeService
        .getinvestigationresulttype(this.id)
        .then((response) => {
          this.item = response;
          this.spinner.hide('investigationResultSpinner');
          this.oninvestigationResultTypeSelection(this.item.investigationResultType);
          if(this.item.createTemplate) {
            this.createTemplateDisable = false;
          } else {
            this.createTemplateDisable = true;
          }

          this.filePathUrl = this.SharedService.getInvestigationResultFilePath(this.item.id);
          if(this.item.base64FileString) {
            let blob = this.dataURItoBlob(this.item.base64FileString);
            let url = window.URL.createObjectURL(blob);


            this.selectedFileBLOB = this.sanitizer.bypassSecurityTrustUrl(url);
          }
          if(this.item.base64FileString != undefined ||
            this.item.base64FileString != ""
          ) {
            if(this.item.base64FileString != null) {
              this.priviewFileExtenstion();
            }
          }

          if(this.item.uploadTemplate || this.item.cannedFile) {
            this.disableFilePath = false;
          } else {
            this.disableFilePath = true;
          }
          if(this.disableFilePath == false) {
            this.disablePreview = false;
          } else {
            this.disablePreview = true;
          }

          setTimeout(() => this.syncInvestigationResultSelectFromModel(), 0);

        });

    }
    else {
      this.item = new InvestigationResultTypeModel();
      this.item.status = "ACTIVE";
      if(this.item.investigationResultType == "") {
        this.item.investigationResultType = "CODEDELEMENT"
      }
      this.oninvestigationResultTypeSelection(this.item.investigationResultType);
      setTimeout(() => this.syncInvestigationResultSelectFromModel(), 0);
    }

    //});
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.syncInvestigationResultSelectFromModel(), 0);
  }

  private syncInvestigationResultSelectFromModel(): void {
    if (!this.item) {
      return;
    }
    const v = this.item.investigationResultType ?? null;
    this.formGroup.get('InvestigationResult')?.patchValue(v, { emitEvent: false });
    if (this.investigationResultTypeDDL) {
      this.investigationResultTypeDDL.selected = v;
    }
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }
  onCreateTemplateChange(item) {
    this.item.createTemplate = !item.createTemplate;
    if(this.item.createTemplate) {
      this.createTemplateDisable = false;
      this.formValidationService.showFailerToast(
        this.translationService.translate("InvestigationResult.CreateTemplateRequired")
      );
      return;
    } else {
      this.createTemplateDisable = true;
    }

  }
  onCannedFileChange(item) {
    this.item.cannedFile = !item.cannedFile;
    this.onFilePath(this.item.cannedFile || this.item.uploadTemplate);
  }

  onUploadTemplateChange(item) {
    this.item.uploadTemplate = !item.uploadTemplate;
    this.onFilePath(this.item.uploadTemplate || this.item.cannedFile);
  }
  onFilePath(event) {
    if(event == true) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("InvestigationResult.FilePathToast")
      );
      this.disableFilePath = false;
    }
    else {
      this.disableFilePath = true;
    }
  }
  public picked(event) {
    let fileList: FileList = event.target.files;
    if(fileList.length > 0) {
      const file: File = fileList[0];
      this.handleInputChange(file); //turn into base64
    }
    if(this.disableFilePath == false) {
      this.disablePreview = false;
    } else {
      this.disablePreview = true;
    }
  }
  deleteimage() {
    this.item.filePath = "";
    this.item.base64FileString = "";
  }

  priviewFileExtenstion() {
    if (this.item.base64FileString.indexOf("docx") > 0) {
      this.filetype = "preview.docx";
    } else if (this.item.base64FileString.indexOf("pdf") > 0) {
      this.filetype = "preview.pdf";
    }
    else if (this.item.base64FileString.indexOf("doc") > 0) {
      this.filetype = "preview.doc";
    }
  }


  handleInputChange(files) {
    var file = files;
    var pattern = /image\/.*|application\/png/;
    var reader = new FileReader();

    if (!file.type.match(pattern)) {
      alert("invalid format");
      return;
    }


    reader.onloadend = this._handleReaderLoaded.bind(this);
    reader.onload = (_event) => {

      this.item.base64FileString = reader.result;
      let blob = this.dataURItoBlob(this.item.base64FileString);
      let url = window.URL.createObjectURL(blob);

      this.selectedFileBLOB = this.sanitizer.bypassSecurityTrustUrl(url);

      this.priviewFileExtenstion();
    };
    this.item.fileName = files.name;
    reader.readAsDataURL(file);
  }
  oninvestigationResultTypeSelection(event) {
    this.item.investigationResultType = event;
    this.formGroup.get('InvestigationResult')?.patchValue(event ?? null, { emitEvent: false });
    if (this.investigationResultTypeDDL) {
      this.investigationResultTypeDDL.selected = event ?? null;
    }
    if(this.item.investigationResultType === "CODEDELEMENT" || this.item.investigationResultType === "NUMERIC" || this.item.investigationResultType === "TEXT" || this.item.investigationResultType === "TEMPLATE" || this.item.investigationResultType === "TEMPLATECANNEDFILE") {
      this.formGroup.get("Name").setValidators([Validators.required]);
      this.ResultValueDetail = true;
      if(this.item.investigationResultType == "TEMPLATECANNEDFILE") {
        this.formGroup.get("Name").setValidators(null);
        this.ResultValueDetail = false;
        this.formGroup.get("CannedFile").enable();
      } else {
        this.formGroup.get("CannedFile").disable();
      }
      if(this.item.investigationResultType == "TEMPLATE") {
        this.formGroup.get("UploadTemplate").enable();
        this.formGroup.get("CreateTemplate").enable();
        this.formGroup.get("Name").setValidators(null);
        this.ResultValueDetail = false;
      } else {
        this.formGroup.get("UploadTemplate").disable();
        this.formGroup.get("CreateTemplate").disable();
      }
    }
    else {
      this.ResultValueDetail = false;
      this.formGroup.get("Name").clearValidators();
    }
    this.formGroup.get("Name").updateValueAndValidity();
    this.formGroup.updateValueAndValidity();
  }



  _handleReaderLoaded(e) {
    let reader = e.target;
    var base64result = reader.result.substr(reader.result.indexOf(",") + 1);
    this.item.filePath = base64result;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    let buttonElement = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    buttonElement.setAttribute('disabled', true);
    try {
      this.formGroup.controls["Code"].setValue(this.item.code);
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.item.id) {
        this.investigationResultTypeService.update(this.item).then((response) => {
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
          (button as HTMLElement).removeAttribute('disabled');
          this.backToList();
        },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          });
      }
      else {
        this.investigationResultTypeService.create(this.item).then(
          (response) => {
            this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    } catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      this.save(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && (event.key === 'x' || event.key === 'X')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    //this.router.navigate(["laboratory/investigation-result-type"]);
    this.closeModal.emit();
  }

  private dataURItoBlob(dataURI) {
    var stringfiletype: string;
    var applicationtype = dataURI.split(',')[0];
    var base64result = dataURI.split(',')[1];
    this.base64datadoc = dataURI.split(',')[1];
    const byteCharacters = atob(base64result);
    const byteArrays = [];

    for(let offset = 0; offset < byteCharacters.length; offset += 512) {
      const slice = byteCharacters.slice(offset, offset + 512);

      const byteNumbers = new Array(slice.length);
      for(let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }

      const byteArray = new Uint8Array(byteNumbers);
      byteArrays.push(byteArray);
    }

    if (applicationtype.indexOf("pdf") >= 0) {
      stringfiletype = 'application/pdf';
    }
    else if (applicationtype.indexOf("docx") >= 0) {
      stringfiletype = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    }
    else if (applicationtype.indexOf("doc") >= 0) {
      stringfiletype = 'application/msword';
    }

    //this.urlservice = this.environmentData.labserviceUrl;
    const blob = new Blob(byteArrays, { type: stringfiletype });
    return blob;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
}
