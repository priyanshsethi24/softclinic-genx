import { Component, ElementRef, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { RejectedResponse } from 'pck-api';
import { BankModel } from '../../models/bank-model';
import { BankService } from '../../services/bank-service';
import { BranchDetailModel } from '../../models/branch-detail-mode';
import { ModalDismissReasons, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { BranchDetailTableComponent } from './branch-detail-table/branch-detail-table.component';
import { WebcamImage, WebcamInitError, WebcamUtil } from 'ngx-webcam';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
@Component({
  selector: 'acc-bank-detail',
  templateUrl: './bank-detail.component.html',
  styleUrls: ['./bank-detail.component.scss']
})
export class BankDetailComponent implements OnInit {
  faPlus = faPlus;
  item: BankModel;
  @ViewChild("content", { static: true }) content: ElementRef;
  @ViewChild('branchDetailTableComponent', { static: false }) branchDetailTableComponent: BranchDetailTableComponent;
  @Input() bankName: string;
  @Output() OnSubmitCancelClick: EventEmitter<{ result: boolean, bankId: string, bankName: string }> = new EventEmitter();
  bankId: string;
  modalReference: NgbModalRef;
  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    ShortName: new FormControl(null),
    Status: new FormControl(null),
  });
  submitted = false;
  closeResult: string;
  picturedata: any;
  constructor(public modalService: NgbModal,
    private bankService: BankService,
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService) { }
  module: string = "BANK";
  panelOpenState = false;
  isDisabled = true;
  step = 0;
  showBranchDetail: boolean = false;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }
  get f() {
    return this.formGroup.controls;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }
  ngOnInit() {
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.bankService
          .getbank(id)
          .then((response) => {
            this.item = response;
            if (this.item == undefined) {
              this.item = new BankModel();
              this.item.branchDetail = new Array<BranchDetailModel>();
            }
            if (this.item.isFacility == true) {
              this.showBranchDetail = true;
            }
          });
      }
      else {
        this.item = new BankModel();
        this.item.status = "ACTIVE";
        this.item.branchDetail = new Array<BranchDetailModel>();
        if (this.bankName) {
          this.item.name = this.bankName;
        }
      }
    });
  }
  onIsFacilityChange(item) {
    this.item.isFacility = !item.isFacility;
    this.showBranchDetail = this.item.isFacility;
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.formGroup.markAllAsTouched();
      this.submitted = true;
      if (this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }
      // if(this.item.isFacility != true) {
      //   this.formValidationService.showFailerToast(
      //     this.translationService.translate("showSuccessToast.FacilityRequired")
      //   );
      //   (button as HTMLElement).removeAttribute('disabled');
      //   (button as HTMLElement).removeAttribute('disabled');
      // return;
      // }

      if (this.item.isFacility == true) {
        if (this.item.branchDetail.length <= 0) {
          this.formValidationService.showFailerToast(
            this.translationService.translate("showSuccessToast.bankdetail")
          );
          this.step = 1;
          (button as HTMLElement).removeAttribute('disabled');
          (button as HTMLElement).removeAttribute('disabled');
          return;
        }
      }
      if (this.item.id) {
        this.bankService
          .update(this.item)
          .then((response) => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
            (rejected: RejectedResponse) => {
              (button as HTMLElement).removeAttribute('disabled');
              this.formValidationService.BindServerErrors(this.formGroup, rejected);
            });
      } else {
        this.bankService.create(this.item).then(
          (response) => {
            this.bankId = response.id;
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.SaveMsg")
            );
            (button as HTMLElement).removeAttribute('disabled');
            this.backToList();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute('disabled');
            this.formValidationService.BindServerErrors(this.formGroup, rejected);
          }
        );
      }
    }

    catch (error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }

  onBackClick() {
    this.backToList();
  }

  private backToList() {
    if (!this.bankName) {
      this.router.navigate(["accounts/bank"]);
    } else {
      this.OnSubmitCancelClick.emit({ result: true, bankId: this.bankId, bankName: this.bankName });
    }
  }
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
    if (reason === ModalDismissReasons.ESC) {
      return "by pressing ESC";
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return "by clicking on a backdrop";
    } else {
      return `with: ${reason}`;
    }
  }
  public openContact(content) {
    //this.content.find(x => x.id == id)
    this.modalReference = this.modalService.open(content, {
      size: "xl",
    });
    this.modalReference.result.then(() => { console.log('When user closes'); }, () => {
      if (this.item.branchDetail.length > 0) {
        this.item.branchDetail.forEach(element => {
          element.iseditmode = false;
        });
      }
    });
  }
  onNewRowAddinDetail(event: any) {
    this.branchDetailTableComponent.tableComponent.refresh();
  }

  onBranchDetailEdit(event: any) {
    this.openContact(this.content);
  }

  onCloseModelPopup(event) {
    this.modalReference.close();
  }
  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Skip if branch-detail modal is open
    const modalElement = document.querySelector('.modal.show');
    if (modalElement) {
      return;
    }

    // Ctrl+S: Save
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      const saveButton = document.querySelector('.card-footer button[type="submit"]') as HTMLButtonElement;
      if (saveButton && !saveButton.disabled) {
        saveButton.click();
      }
      return;
    }

    // Alt+Shift+X: Cancel
    if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }

    // Escape: Cancel/Back
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }

}

