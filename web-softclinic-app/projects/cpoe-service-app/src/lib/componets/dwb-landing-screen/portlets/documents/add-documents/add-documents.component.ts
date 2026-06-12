import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { DocumentListComponent } from 'patient-service-app';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-add-documents',
  templateUrl: './add-documents.component.html',
  styleUrls: ['./add-documents.component.scss']
})
export class AddDocumentsComponent implements OnInit {
  @ViewChild('documentListComponent', { static: true })
  public documentListComponent: DocumentListComponent;
  @Output() onCancelClick = new EventEmitter();
  documentsEntry: string;
  documentsList: string;

  constructor(public translationService: ResourceTranslationService) { }
  modalReference: NgbModalRef;

  ngOnInit() {
    this.documentsEntry = this.translationService.translate("DWB.DocumentsEntry");
    this.documentsList = this.translationService.translate("DWB.DocumentsList");
  }

  onCloseModelPopup(event) {
    this.modalReference.close();
  }
  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

  }
  onCancel() {
    this.onCancelClick.emit();
  }
}
