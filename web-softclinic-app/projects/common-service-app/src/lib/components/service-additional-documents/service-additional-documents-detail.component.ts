import { Component, OnInit, Input } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ServiceAdditionalDocumentService } from "../../services/service-additional-document-service";
import { ServiceAdditionalDocumentModel } from "../../models/service-additional-document-model";
import {
  CommonDropdownModel,
  ResourceTranslationService,
} from "pck-general-components";
import { DepartmentService } from "../../services/department-service";
import { FormGroup } from '@angular/forms';
import { AngularEditorConfig } from '@kolkov/angular-editor';

@Component({
  selector: "cmn-service-additional-documents-detail",
  templateUrl: "./service-additional-documents-detail.component.html",
  styleUrls: ["./service-additional-documents-detail.component.scss"],
})
export class ServiceAdditionalDocumentsDetailComponent implements OnInit {
  @Input()
  item: ServiceAdditionalDocumentModel;
  @Input() ServiceAdditionalDocumentformGroup: FormGroup;
  @Input() submitted: boolean;
  DepartmentData: CommonDropdownModel[] = [];
  ServiceData: CommonDropdownModel[] = [];
  constructor(
    public translationService: ResourceTranslationService,
    private departmentService: DepartmentService
  ) { }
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
  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  ngOnInit() {
    this.departmentService.fetch_Enum("DepartmentType").then((response) => {
      this.DepartmentData = response;
    });
  }
  get f() {
    return this.ServiceAdditionalDocumentformGroup.controls;
  }
  onStatusChange(item) {
    this.item.checked = !item.checked;
  }
  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }


  onDateChange(datevalue, fieldName) {
    if (fieldName === 'inactivationFromDateTime')
      this.item.inactivationFromDateTime = datevalue;
    else if(fieldName === 'InactivationDate') {
      this.item.inactivationDate = datevalue;

    }
  }




}
