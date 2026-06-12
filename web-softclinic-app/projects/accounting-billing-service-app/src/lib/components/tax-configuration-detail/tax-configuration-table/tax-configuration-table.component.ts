import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ResourceTranslationService } from 'pck-general-components';
import { TaxConfigurationDetaiModel } from '../../../models/tax-configuration-detail-model';
import { TaxConfigurationModel } from '../../../models/tax-configuration-model';
import { TaxConfigurationService } from '../../../services/tax-configuration-service';

@Component({
  selector: 'acc-tax-configuration-table',
  templateUrl: './tax-configuration-table.component.html',
  styleUrls: ['./tax-configuration-table.component.scss']
})
export class TaxConfigurationTableComponent implements OnInit {
  @ViewChild("content", { static: true }) content: ElementRef;
  @Input() item: TaxConfigurationDetaiModel = new TaxConfigurationDetaiModel();
  public Id: string;
  closeResult: string;
  constructor(public translationService: ResourceTranslationService,
    public modalService: NgbModal) { }

  ngOnInit() {
  }
  trackByIndex(index: number, obj: any): any {
    return index;
  }
  configure() { }
  onConfogureChange(item) { }
  onConfogureMedicaionChange(item) { }
  onApplicableChange(item) { }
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
  public openContact(content, id) {
    this.Id = id;
    // this.exceptionTaxConfigurationComponent
    const modal = this.modalService.open(content, {
      size: "lg",
    });
    modal.result.then(() => { console.log('When user closes'); }, () => {

    });
  }
}
