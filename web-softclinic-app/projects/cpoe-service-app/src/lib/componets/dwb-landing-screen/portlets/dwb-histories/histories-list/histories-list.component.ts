import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { RejectedResponse } from 'pck-api';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-histories-list',
  templateUrl: './histories-list.component.html',
  styleUrls: ['./histories-list.component.scss']
})
export class HistoriesListComponent implements OnInit {

  @Input() histroies: string = "";
  @Output() onCancelClick = new EventEmitter();
  @Output() sendData = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();
  @Output() onCloseClick = new EventEmitter<any>();

  constructor(public modalService: NgbModal,
    public translationService: ResourceTranslationService) { }

  ngOnInit() {
  }

  onCreate(event) { }



  getData() {
    return this.histroies
  }

  histroiesChange(event) {
    this.sendData.emit(this.histroies);
  }
  onCancel() {
    this.onCloseClick.emit();
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

  }
  onTextValueChange(field) {
    this.histroies = field.value;
  }

  OnDivClick() {
    this.OnSelectClick.emit();
  }
}
