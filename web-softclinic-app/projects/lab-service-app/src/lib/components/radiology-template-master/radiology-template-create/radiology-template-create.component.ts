import { Component, ElementRef, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedService } from '../../../services/shared.service';
import { FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { RadiologyRequisitionTemplateMasterService } from '../../../services/radiology-requisition-template-master-service';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { radiologyTemplateMasterModel } from '../../../models/radiology-template-master-model';
import { RejectedResponse } from 'pck-api';

@Component({
  selector: 'lab-radiology-template-create',
  templateUrl: './radiology-template-create.component.html',
  styleUrls: ['./radiology-template-create.component.css']
})
export class RadiologyTemplateCreateComponent implements OnInit {
  @ViewChild('editor', { static: false, read: ElementRef }) editor: ElementRef | undefined;
  @ViewChild('sectionName', { static: false }) sectionSelect: MatSelectComponent;
  module: string = "RadiologyTemplateMaster";
  formGroup = new FormGroup({
    Code: new FormControl(""),
    templateName: new FormControl("", Validators.required),
    sectionName: new FormControl("", Validators.required),
    Status: new FormControl(null),
  });
  sectionMasterData: any = [];
  submitted = false;
  isPreviewPage: boolean;
  item: radiologyTemplateMasterModel = new radiologyTemplateMasterModel();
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

  constructor(public router: Router,
    private radiologyTemplatemasterservice: RadiologyRequisitionTemplateMasterService,
    public sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.getSectionMaster();
    this.formGroup.controls['Code'].setValue(this.item.code);

    this.isPreviewPage = this.route.snapshot.url.some(segment => segment.path === 'preview');

    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.radiologyTemplatemasterservice
          .getRadiologyTemplateMastersData(id)
          .then((response) => {
            this.item = Object.assign(new radiologyTemplateMasterModel(), response);
            setTimeout(() => this.syncSectionFromModel(), 0);
          });

      } else {
        this.item.status = "ACTIVE";
      }
    });
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  getSectionMaster() {
    this.sharedService
      .getSectionList(
        '', '*'
      )
      .then((response: any) => {
        console.log(response);
        this.sectionMasterData = response.value;
        setTimeout(() => this.syncSectionFromModel(), 0);
      });
  }

  /** gc-mat-select uses FormControl value when fControl is set; keep model + control + selected in sync. */
  private syncSectionFromModel(): void {
    const emptyGuid = '00000000-0000-0000-0000-000000000000';
    let sid = this.item?.sectionId ?? null;
    if (sid === emptyGuid || sid === '') {
      sid = null;
    }
    this.formGroup.get('sectionName')?.patchValue(sid, { emitEvent: false });
    if (this.sectionSelect) {
      this.sectionSelect.selected = sid;
    }
  }


  onStatusChange(status) {
    this.item.status = status;
  }

  save(event) {
    this.formGroup.markAllAsTouched();
    this.submitted = true;
    
    if(this.formGroup.invalid) {
      this.submitted = false;
      return;
    }

    this.submitted = true;
    if(this.item.id) {
      this.item.name = this.item.templateName;
      this.radiologyTemplatemasterservice.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
        this.submitted = false;
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
          this.submitted = false;
        });
    }
    else {
      this.item.name = this.item.templateName;
      this.radiologyTemplatemasterservice.create(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.submitted = false;
        this.backToList();
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
        this.submitted = false;
      });
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && !event.shiftKey && !event.altKey && event.code === 'KeyS') {
      event.preventDefault();
      this.save(event);
    } else if (event.code === 'Escape' && !event.altKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.backToList();
  }

  backToList() {
    this.router.navigate(["laboratory/radiologytemplatemaster"]);
  }

  onTextValueChange(event) {
    this.item.templateName = event.value;
  }

  onFilterValueChange(event) {
    this.item.sectionId = event;
    this.formGroup.get('sectionName')?.patchValue(event ?? null, { emitEvent: false });
    if (this.sectionSelect) {
      this.sectionSelect.selected = event ?? null;
    }
  }



}
