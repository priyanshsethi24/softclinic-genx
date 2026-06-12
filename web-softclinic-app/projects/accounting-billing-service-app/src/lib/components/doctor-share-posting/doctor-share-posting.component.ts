import { Component, HostListener, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { SharedService } from '../../services/shared.service';
import { DoctorShareRewardService } from '../../services/doctor-share-reward-service';
import { DatePipe } from '@angular/common';
import { FormValidationService, ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'acc-doctor-share-posting',
  templateUrl: './doctor-share-posting.component.html',
  styleUrls: ['./doctor-share-posting.component.css']
})
export class DoctorSharePostingComponent implements OnInit {

  formGroup = new FormGroup({
    Date: new FormControl("", Validators.required),
    VisitType: new FormControl("", Validators.required),
  });
  date: any;
  visitType: string;
  visitTypeData: [] = [];

  constructor(
    private sharedService: SharedService,
    private doctorShareRewardService: DoctorShareRewardService,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit(): void {
    var date = new Date();
    this.date = new Date(date.setDate(date.getDate() - 1));
    this.sharedService.fetch_Enum_From_PatientService("ApplicableVisitType").then((response: any) => {
      this.visitTypeData = response.filter(x => x.id == "INPATIENT" || x.id == "OUTPATIENT");
      this.visitType = this.visitTypeData.filter(x => x["id"] == "INPATIENT")[0]["id"];
    })

  }

  onDateChange(datevalue, fieldName) {
    this.date = datevalue;
  }

  onVisitTypeChange(event) {
    this.visitType = event
  }

  radioChange(event) {
    this.visitType = event;
  }

  process() {
    const currentDate = new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
    const selectedDate = new Date(this.date._d ? this.date._d.getFullYear() : this.date.getFullYear(), this.date._d ? this.date._d.getMonth() : this.date.getMonth(), this.date._d ? this.date._d.getDate() : this.date.getDate());
    if(selectedDate >= currentDate) {
      this.formValidationService.showFailerToast(this.translationService.translate("DoctorShareReward.DateValidation"));
      return;
    }
    this.doctorShareRewardService.doctorPostingFromInvoice(this.datepipe.transform(this.date, 'dd/MM/yyyy'), this.visitType).then((response: any) => {
      this.formValidationService.showSuccessToast(
        this.translationService.translate("DoctorShareReward.DoctorPostingIsCompleted")
      );
    });
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.ctrlKey && event.code === 'KeyS') {
      event.preventDefault();
      event.stopPropagation();
      this.process();
      return;
    }
    if (event.code === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
  }
}
