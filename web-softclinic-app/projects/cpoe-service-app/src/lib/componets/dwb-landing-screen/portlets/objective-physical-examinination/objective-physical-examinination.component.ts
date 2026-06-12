import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'cpoe-objective-physical-examinination',
  templateUrl: './objective-physical-examinination.component.html',
  styleUrls: ['./objective-physical-examinination.component.scss']
})
export class ObjectivePhysicalExamininationComponent implements OnInit {

  @ViewChild("content", { static: true }) content: ElementRef;
  @Input() zoomOut: any;
  modalReference: NgbModalRef;
  closeResult: string;
  hideTxt: boolean = true;
  @Input() cancelBtn: boolean = false;
  @Input() physicalExamination: string = "";
  @Output() onCancelClick = new EventEmitter();
  @Output() sendData = new EventEmitter();
  @Output() OnSelectClick = new EventEmitter();
  constructor(public modalService: NgbModal,
    private sanitizer: DomSanitizer) { }

  ngOnInit() {
  }

  onCreate(event) { }

  openfunction(content) {
    this.modalService.open(this.content).result.then(
      (result) => {
        this.closeResult = `Closed with: ${result}`;
      },
      (reason) => {
        this.closeResult = `Dismissed ${this.getDismissReason(reason)}`;
      }
    );
  }

  private getDismissReason(reason: any): string {
    if(reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if(reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }

  public openContent(content, event) {
    if(!event) {
      this.modalReference.close();
    }
    else {
      this.modalReference = this.modalService.open(content, {
        size: "xl",
        windowClass: 'modal-holder', centered: true
      });
      this.modalReference.result.then(() => { event = false; console.log('When user closes'); }, () => {
      });
    }
  }
  public hideTextArea() {
    if(this.hideTxt) {
      this.hideTxt = false;
    }
    else
      this.hideTxt = true;
  }
  getData() {
    return this.physicalExamination
  }
  onCancel(event) {
    this.onCancelClick.emit(event);
  }
  physicalExaminationChange(event) {
    this.sendData.emit(this.physicalExamination);
  }
  OnDivClick() {
    this.OnSelectClick.emit();
  }
}
