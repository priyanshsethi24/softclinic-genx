import { Component, EventEmitter, HostListener, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { BankModel } from '../../../models/bank-model';
import { BranchDetailModel } from '../../../models/branch-detail-mode';
import { BankService } from '../../../services/bank-service';

@Component({
  selector: 'acc-branch-detail',
  templateUrl: './branch-detail.component.html',
  styleUrls: ['./branch-detail.component.scss']
})
export class BranchDetailComponent implements OnInit {
  submitted: boolean;
  @Input() mainitem: BankModel;
  @Input() item: BranchDetailModel[];
  itembranch: BranchDetailModel = new BranchDetailModel();
  @Output() onNewRowAdd = new EventEmitter<any>();
  @Output() onCloseModel = new EventEmitter<any>();
  @ViewChild('branchDetailTable', { static: true })
  branchDetailformGroup: FormGroup;
  accountTypeData: any = [];
  IsEditMode: boolean;
  edititemIndex: number = 0;
  constructor(private bankService: BankService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService) { }

  get f() {
    return this.branchDetailformGroup.controls;
  }
  ngOnInit() {
    this.bankService.fetch_Enum("AccountType").then((response: any) => {
      this.accountTypeData = response;
    });

    this.branchDetailformGroup = new FormGroup({
      BranchName: new FormControl("", Validators.required),
      MICR: new FormControl("", [Validators.required, Validators.pattern("^[a-zA-Z0-9]+$")]),
      BranchAddress: new FormControl(null),
      AccountLimit: new FormControl("", [Validators.required, Validators.pattern("^[0-9]+$"), Validators.maxLength(10)]),
      IFCS: new FormControl("", [Validators.required, Validators.pattern("^[a-zA-Z0-9 ]+$"), Validators.maxLength(11)]),
      AccountType: new FormControl(null),
      AccountNo: new FormControl("", [Validators.required, Validators.pattern("^[0-9]+$"), Validators.minLength(9), Validators.maxLength(18)]),
    });

    if (this.item.find(x => x.iseditmode == true)) {
      this.itembranch = this.item.find(x => x.iseditmode == true);
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
    }
  }
  accountTypeChange(event: any) {
    this.itembranch.accountType = event;
  }

  onTextValueChange(field) {
    this.itembranch[field.text] = field.value;
    if(field.text == "micr") {
      this.onBlurEvent(field.value);
    }
  }
  onBlurEvent(field: any) {
    if(field.length > 11) {
      this.branchDetailformGroup.controls['MICR'].setErrors({ CustomError: true });
      return;
    } else {
      this.itembranch.micr = field;
    }
  }


  additemcontact() {
    this.submitted = true;
    if(this.branchDetailformGroup.invalid) {
      return;
    }
    this.submitted = false;
    if(this.IsEditMode) {
      this.item[this.edititemIndex] = this.itembranch;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.onNewRowAdd.emit(this.itembranch);
      this.item.push(this.itembranch);
    }
    this.IsEditMode = false;
    this.itembranch = new BranchDetailModel();
    // this.modalService.dismissAll();
    this.onCloseModel.emit(true);
    this.submitted = false;
  }
  onTextAreaValueChange(field) {
    this.itembranch[field.text] = field.value;
  }

  save() {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.branchDetailformGroup.markAllAsTouched();
    this.additemcontact();
  }

  onBackClick() {
    if(this.IsEditMode) {
      this.item[this.edititemIndex].iseditmode = false;
      this.IsEditMode = false;
    }
    //this.modalService.dismissAll();
    this.onCloseModel.emit(true);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    // Only handle shortcuts when modal is open
    const modalElement = document.querySelector('.modal.show');
    if (!modalElement) {
      return;
    }

    // Ctrl+S or Enter: Save
    if ((event.ctrlKey && event.code === 'KeyS') || event.code === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      this.save();
      return;
    }

    // Alt+Shift+X or Esc: Cancel
    if ((event.altKey && event.shiftKey && event.code === 'KeyX') || event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.onBackClick();
      return;
    }
  }
}
