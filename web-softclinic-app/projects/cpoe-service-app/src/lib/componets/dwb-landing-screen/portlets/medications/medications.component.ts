import { Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { OrderdetailModel } from 'pck-general-components';
import { MedicationdetailsModel } from '../../../../models/medicationdetails-model';


@Component({
  selector: 'cpoe-medications',
  templateUrl: './medications.component.html',
  styleUrls: ['./medications.component.scss']
})
export class MedicationsComponent implements OnInit {

  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('medicin', { static: true }) public medicin: ElementRef;

  modalReference: NgbModalRef;
  closeResult: string;
  hideTxt: boolean = true;
  @Input() data: any;
  medication: OrderdetailModel[];
  @Input() cancelBtn: boolean = false;
  @Output() onCancelClick = new EventEmitter();
  @Input() medicationdetails: MedicationdetailsModel[];
  constructor(public modalService: NgbModal,
    private sanitizer: DomSanitizer) { }

  ngOnInit() {
    console.log("data " + this.data);
    // this.bindcompo();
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
  public bindcompo() {
    if(this.data.length != 0) {
      this.medication = this.data[0].orderdetails.filter(x => x.moduleName == "Drugs");
      this.medicationdetails = [];
      if(this.medication.length != 0) {
        this.medication.forEach((element: OrderdetailModel) => {
          this.medicationdetails.push(JSON.parse(element.otherDetail));
        });
      } else {
        this.medicationdetails = [];
      }
    } else {
      this.medicationdetails = [];
    }
  }
  onCancel(event) {
    this.onCancelClick.emit(event);
  }
}
