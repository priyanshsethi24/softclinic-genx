import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { MLCDetailsService } from '../../services/mlc-details-service';

export class MLCDetailsModel {
  id: number;
  code: string;
  mlcNo: string;
  noticeDate: Date;
  noticeTime: string;
  firNo: string;
  esicInsuranceNo: string;
  examinationDate: Date;
  examinationTime: string;
  policeStation: string;
  place: string;
  returnJoiningDate: Date;
  absentDays: number;
  causeOfAccident: string;
  natureOfInjury: string;
  broughtBy: string;
  informedToPolice: boolean;
  declarationRequired: boolean;
  accompaniedByPC: string;
  policeDetails: string;
  forceDescription: string;
  identificationMark1: string;
  identificationMark2: string;
  woundDetails: WoundDetailModel[] = [];
  status: number = 1;
}

export class WoundDetailModel {
  descriptionOfWound: string;
  dimension: string;
  ageOfWound: string;
  causativeWeapon: string;
  simpleGrievous: string;
}

@Component({
  selector: 'ipd-mlc-details-detail',
  templateUrl: './mlc-details-detail.component.html'
})
export class MLCDetailsDetailComponent implements OnInit {
  toYesNo(val: boolean): string {
    return val === true ? 'Yes' : val === false ? 'No' : '';
  }
  formatDateOnly(date: any): any {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    // Return formatted string (e.g., Mar 27 2026)
    return `${d.toLocaleString('en-US', { month: 'short' })} ${d.getDate()} ${d.getFullYear()}`;
  }
  fGroup: FormGroup;
  itemMLC: MLCDetailsModel = new MLCDetailsModel();
  submitted: boolean = false;
  broughtByList: any[] = [];
  yesNoList: any[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private mlcDetailsService: MLCDetailsService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit(): void {
    this.initializeForm();
    this.loadDropdownData();
    this.loadMLCDetails();
  }

  initializeForm() {
    this.fGroup = new FormGroup({
      code: new FormControl({ value: this.itemMLC.code, disabled: true }),
      mlcNo: new FormControl(this.itemMLC.mlcNo, [Validators.required]),
      noticeDate: new FormControl(this.itemMLC.noticeDate, [Validators.required]),
      noticeTime: new FormControl(this.itemMLC.noticeTime, [Validators.required]),
      firNo: new FormControl(this.itemMLC.firNo, [Validators.required, Validators.maxLength(50)]),
      esicInsuranceNo: new FormControl(this.itemMLC.esicInsuranceNo, [Validators.pattern(/^[a-zA-Z0-9]*$/), Validators.maxLength(50)]),
      examinationDate: new FormControl(this.itemMLC.examinationDate, [Validators.required]),
      examinationTime: new FormControl(this.itemMLC.examinationTime, [Validators.required]),
      policeStation: new FormControl(this.itemMLC.policeStation, [Validators.required, Validators.maxLength(100)]),
      place: new FormControl(this.itemMLC.place, [Validators.required, Validators.maxLength(200)]),
      returnJoiningDate: new FormControl(this.itemMLC.returnJoiningDate, [Validators.required]),
      absentDays: new FormControl(this.itemMLC.absentDays, [Validators.required, Validators.pattern(/^[0-9]+$/)]),
      causeOfAccident: new FormControl(this.itemMLC.causeOfAccident, [Validators.required]),
      natureOfInjury: new FormControl(this.itemMLC.natureOfInjury, [Validators.required]),
      broughtBy: new FormControl(this.itemMLC.broughtBy, [Validators.required]),
      informedToPolice: new FormControl(this.itemMLC.informedToPolice),
      declarationRequired: new FormControl(this.itemMLC.declarationRequired),
      accompaniedByPC: new FormControl(this.itemMLC.accompaniedByPC, [Validators.maxLength(100)]),
      policeDetails: new FormControl(this.itemMLC.policeDetails),
      forceDescription: new FormControl(this.itemMLC.forceDescription),
      identificationMark1: new FormControl(this.itemMLC.identificationMark1),
      identificationMark2: new FormControl(this.itemMLC.identificationMark2),
      status: new FormControl(this.itemMLC.status)
    });
  }

  loadDropdownData() {
    this.broughtByList = [
      { id: 'Police', name: 'Police' },
      { id: 'Family', name: 'Family' },
      { id: 'Ambulance', name: 'Ambulance' },
      { id: 'Friend', name: 'Friend' },
      { id: 'Self', name: 'Self' },
      { id: 'Other', name: 'Other' }
    ];
    this.yesNoList = [
      { id: 'Yes', name: 'Yes' },
      { id: 'No', name: 'No' }
    ];
  }

  loadMLCDetails() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.mlcDetailsService.getMLCDetailsById(id).then(
        (response) => {
          this.itemMLC = response;
          // Ensure MLC ID is visible and not blank
          if (!this.itemMLC.code || this.itemMLC.code === '' || this.itemMLC.code === 'Auto generated') {
            this.itemMLC.code = this.itemMLC.mlcNo || 'Auto generated';
          }
          // Format dates to only show date part (e.g., Mar 27 2026)
          this.itemMLC.noticeDate = this.formatDateOnly(this.itemMLC.noticeDate);
          this.itemMLC.examinationDate = this.formatDateOnly(this.itemMLC.examinationDate);
          this.itemMLC.returnJoiningDate = this.formatDateOnly(this.itemMLC.returnJoiningDate);
          this.fGroup.patchValue(this.itemMLC);
          // No conversion here, keep as boolean for model
        },
        (error) => console.error('Error loading MLC details:', error)
      );
    }
  }

  onTextValueChange(field: any) { this.itemMLC[field.text] = field.value; }
  onMLCCodeChange(code: string) { this.itemMLC.code = code; }
  onDateChange(dateValue: any, fieldName: string) { this.itemMLC[fieldName] = dateValue; }
  onTimeValueChange(field: any) { this.itemMLC[field.text] = field.value; }
  onBroughtBySelection(event: any) { this.itemMLC.broughtBy = event; }
  onInformedToPoliceSelection(event: any) { this.itemMLC.informedToPolice = event; }
  onDeclarationRequiredSelection(event: any) { this.itemMLC.declarationRequired = event; }
  onStatusChange(status: any) { this.itemMLC.status = status; }

  addWoundRow() {
    if (!this.itemMLC.woundDetails) this.itemMLC.woundDetails = [];
    this.itemMLC.woundDetails.push(new WoundDetailModel());
  }

  removeWoundRow(index: number) {
    if (this.itemMLC.woundDetails && index >= 0) {
      this.itemMLC.woundDetails.splice(index, 1);
    }
  }

  save() {
    this.submitted = true;
    this.fGroup.markAllAsTouched();
    if (this.fGroup.invalid) return;

    const mlcData = { ...this.itemMLC, code: this.fGroup.get('code')?.value };
    const savePromise = this.itemMLC.id
      ? this.mlcDetailsService.updateMLCDetails(this.itemMLC.id.toString(), mlcData)
      : this.mlcDetailsService.createMLCDetails(mlcData);

    savePromise.then(
      () => {
        this.formValidationService.showSuccessToast(
          this.translationService.translate('Common.SaveMsg')
        );
        this.router.navigate(['/mlc-details']);
      },
      (error) => {
        this.formValidationService.showFailerToast(
          error.message || this.translationService.translate('Common.ErrorMsg')
        );
      }
    );
  }

  onBackClick() { this.router.navigate(['/mlc-details']); }
}
