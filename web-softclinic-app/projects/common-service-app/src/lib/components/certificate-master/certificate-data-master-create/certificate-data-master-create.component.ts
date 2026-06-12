import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AngularEditorConfig } from '@kolkov/angular-editor';
import { MatAccordion, MatExpansionPanel } from '@angular/material/expansion';
import { certificateMasterData } from '../../../models/certificate-model';
import { CertificatemasterService } from '../../../services/certificatemaster-service';
import { SharedService } from '../../../services/shared.service';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-certificate-data-master-create',
  templateUrl: './certificate-data-master-create.component.html',
  styleUrls: ['./certificate-data-master-create.component.css']
})
export class CertificateDataMasterCreateComponent implements OnInit, AfterViewInit {
  @ViewChild('editor', { static: false, read: ElementRef }) editor: ElementRef | undefined;
  @ViewChild('accordion') accordion: MatAccordion;
  formGroup = new FormGroup({
    certificateName: new FormControl("", Validators.required),
    certificateType: new FormControl("", Validators.required),
    issuedBy: new FormControl("", Validators.required),
    signatureOfAuthority: new FormControl("", Validators.required),
    /*  patientType: new FormControl(""), */
  });
  typeOfCertificateName: string;
  certificateType: string;
  variableGroups = [];
  certificateTypeData = [
    { display: "Consent", value: "consent" },
    { display: "Medical", value: "medical" },
    { display: "Admission", value: "admission" },
    { display: "Discharge", value: "discharge" },
    { display: "Surgical", value: "surgical" },
    { display: "Vaccination", value: "vaccination" },
    { display: "Referral", value: "Referral" },
    { display: "Mental Health", value: "mentalhealth" },
    { display: "Pregnancy", value: "pregnancy" },
    { display: "Death", value: "death" },
    { display: "Chronic Illness", value: "chronicillness" },
    { display: "Emergency", value: "emergency" },
    { display: "Injury", value: "injury" },
    { display: "Letter", value: "letter" },
    { display: "Leave", value: "leave" },
    { display: "Greeting", value: "greeting" },
    { display: "Other", value: "other" }
  ];
  item: certificateMasterData = new certificateMasterData();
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
  certificateTemplateList: any[] = [];
  draggedPlaceholder = '';
  htmlContent = '';
  constructor(public router: Router,
    public certificatemasterService: CertificatemasterService,
    public sharedService: SharedService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.getCertificateTemplateList();
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if(id) {
        this.certificatemasterService
          .getCertificate(id)
          .then((response) => {
            this.item = response;
          });
      }
      else {
        this.item = new certificateMasterData();
        this.item.status = "ACTIVE";
      }
    });
  }

  ngAfterViewInit() {
    if (!this.editor) return;
    const editorElem = this.editor.nativeElement.querySelector('.angular-editor-textarea');
    if (!editorElem) return;
    editorElem.addEventListener('dragover', (event) => {
      event.preventDefault();
    });
    editorElem.addEventListener('drop', (event) => {
      event.preventDefault();
      const data = event.dataTransfer?.getData('text/plain') || '';
      this.insertTextAtCursor(data);
    });
  }

  onBackClick() {
    this.backToList();
  }

  backToList() {
    this.router.navigate(["generalmaster/certificatemaster"]);
  }

  getCertificateTemplateList() {
    return this.sharedService.fetchOdataCertificate('', '*').then((res) => {
      const rawTemplates = res.value;
      // Mapping table names to variable group names
      const groupNameMap = {
        "employee": "Doctor",
        "certificate_templatemaster": "Additional",
        "patient": "Patient",
        "facility": "Facility"
      };
      this.variableGroups = rawTemplates.map((template) => {
        const columns = JSON.parse(template.identifierTableColumns);
        const tableName = template.identifierTableName.toLowerCase(); // normalize case
        const groupName = groupNameMap[tableName] || this.capitalizeFirst(tableName); // fallback to capitalized
        const properties = columns
          .filter(col => col.ColumnStatus)
          .map(col => ({
            name: col.ColumnDisplayName,
            placeholder: `{${col.ColumnName}}`
            /* {${tableName}_${col.ColumnName}} */
          }));
        return {
          name: groupName,
          properties: properties
        };
      });
    });
  }

  capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  onTextValueChange(event) {
    this.item.certificateName = event.value;
  }

  onTextValueChangeIssue(event) {
    this.item.issuedBy = event.value;
  }

  onTextValueChangeSignature(event) {
    this.item.signatureOfAuthority = event.value;
  }

  onFilterValueChange(event) {
    this.certificateType = event;
    this.item.certificateType = event;
  }

  onDragStart(event: DragEvent, placeholder: string) {
    event.dataTransfer?.setData('text/plain', placeholder);
    this.draggedPlaceholder = placeholder;
  }

  insertTextAtCursor(text: string) {
    if (!this.editor) return;
    const editorElem = this.editor.nativeElement.querySelector('.angular-editor-textarea');
    if(!editorElem) {
      this.item.templateEditor += text;
      return;
    }
    editorElem.focus();
    const sel = window.getSelection();
    if(!sel || sel.rangeCount === 0) {
      this.item.templateEditor += text;
      return;
    }
    const range = sel.getRangeAt(0);
    range.deleteContents();

    const textNode = document.createTextNode(text);
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);

    this.item.templateEditor = editorElem.innerHTML;
  }

  closeOtherPanels(openedPanel: MatExpansionPanel) {
    this.accordion._headers.forEach(header => {
      if (header.panel !== openedPanel) {
        header.panel.close();
      }
    });
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    if(this.item.id) {
      this.certificatemasterService.update(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.UpdateMsg")
        );
        this.backToList();
      },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.formGroup, rejected);
        });
    }
    else {
      this.certificatemasterService.create(this.item).then((response) => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate("Common.SaveMsg")
        );
        this.backToList();
      }, (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
    }
  }


}
