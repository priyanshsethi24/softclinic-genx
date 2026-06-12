import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ResourceTranslationService, MaskDateInputComponent, CommonMethod } from 'pck-general-components';
import { NonAvailabilityDetailsModel, nonWeekdayslot, nonavailabilityslotTimings } from '../../../../models/non-availability-details-model';
import { AppointmentSlotTypeModel } from '../../../../models/appointment-slot-type-model';
import momentImported from 'moment';
const moment = momentImported;

@Component({
  selector: 'psa-non-availability-details',
  templateUrl: './non-availability-details.component.html',
  styleUrls: ['./non-availability-details.component.scss']
})
export class NonAvailabilityDetailsComponent implements OnInit {
  @ViewChild('dateControlselectedfromDate') public dateControlselectedfromDate: MaskDateInputComponent;
  @ViewChild('dateControlselectedtoDate') public dateControlselectedtoDate: MaskDateInputComponent;

  @Input() item: NonAvailabilityDetailsModel[];
  @Input() slotTypesData: AppointmentSlotTypeModel[];
  @Input() formGroup: FormGroup;
  @Input() nonavailabilityFG: FormGroup;
  @Input() submitted: boolean;

  monday: string = "";
  tuesday: string = "";
  wednesday: string = "";
  thursday: string = "";
  friday: string = "";
  saturday: string = "";
  sunday: string = "";
  WeekDays = [{
    id: "monday",
    // name: "Monday",
    name: this.monday = this.translationService.translate("Common.Monday"),
    displayName: "Monday"
  }, {
    id: "tuesday",
    // name: "Tuesday",
    name: this.tuesday = this.translationService.translate("Common.Tuesday"),
    displayName: "Tuesday"
  }, {
    id: "wednesday",
    // name: "Wednesday",
    name: this.wednesday = this.translationService.translate("Common.Wednesday"),
    displayName: "Wednesday"
  },
  {
    id: "thursday",
    // name: "Thursday",
    name: this.thursday = this.translationService.translate("Common.Thursday"),
    displayName: "Thursday"
  }, {
    id: "friday",
    // name: "Friday",
    name: this.friday = this.translationService.translate("Common.Friday"),
    displayName: "Friday"
  }, {
    id: "saturday",
    // name: "Saturday",
    name: this.saturday = this.translationService.translate("Common.Saturday"),
    displayName: "Saturday"
  }, {
    id: "sunday",
    // name: "Sunday",
    name: this.sunday = this.translationService.translate("Common.Sunday"),
    displayName: "Sunday"
  }]
  slotType = ["Morning", "Evening"];
  selectIndex: number = -1;
  selectedfromDate: string;
  selectedtoDate: string;

  public mask = {
    guide: true,
    showMask: true,
    mask: [/\d/, /\d/, '/', /\d/, /\d/, '/', /\d/, /\d/, /\d/, /\d/]
  };

  constructor(
    public translationService: ResourceTranslationService,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    if(this.item.length === 0) {
      this.item.push(
        <NonAvailabilityDetailsModel>{
          rowid: 0,
          rcNonAvailabilityAvailTimings: new Array<nonWeekdayslot>()
        }
      );
      this.AvailabilityDetailData(0);
    }
    else {
      for(let index = 0; index < this.item.length; index++) {
        const element = this.item[index];
        if(this.item[index].rcNonAvailabilityAvailTimings.length === 0) {
          this.AvailabilityDetailData(index);
        }
      }
    }
    this.getNonAvailabilityData(0, true);
  }

  AvailabilityDetailData(index: number) {
    this.WeekDays.forEach(element => {
      let slottypelist = new Array<nonavailabilityslotTimings>();
      this.slotTypesData.forEach(slot => {
        slottypelist.push(
          <nonavailabilityslotTimings>{
            name: slot.displayName,
            fromTime: slot.fromTime.toString(),
            toTime: slot.toTime.toString(),
            active: true,
            activeInDiffTime: false,
            diffFromTime: "",
            diffToTime: ""
          });
      });
      this.item[index].rcNonAvailabilityAvailTimings.push({
        "day": element.name,
        "slotTypes": slottypelist
      });
    });
  }

  eventCheck(event, obj: NonAvailabilityDetailsModel, index: number) {
    this.selectIndex = -1;
    this.item.forEach(element => {
      element.selected = false;
    });
    this.getNonAvailabilityData(index, event.source.checked);
  }

  getNonAvailabilityData(index, checkedValue) {
    this.item[index].selected = checkedValue;
    if(checkedValue) {
      this.selectIndex = index;
    }
    this.selectedfromDate = this.item[index].fromDate;
    this.selectedtoDate = this.item[index].toDate;
    this.dateControlselectedfromDate.setDate(this.selectedfromDate)
    this.dateControlselectedtoDate.setDate(this.selectedtoDate);
  }

  changeFormDate(datevalue) {
    let index = this.selectIndex == -1 ? 0 : this.selectIndex;
    this.item[index].fromDate = datevalue;
    this.selectedfromDate = this.item[index].fromDate;
    this.dateControlselectedfromDate.setDate(moment(this.selectedfromDate, this.common.momentDateFormat).format(this.common.momentDateFormat))
  }

  changeToDate(datevalue) {
    let index = this.selectIndex == -1 ? 0 : this.selectIndex;
    this.item[index].toDate = datevalue;
    this.selectedtoDate = this.item[index].toDate;
    this.dateControlselectedtoDate.setDate(moment(this.selectedtoDate, this.common.momentDateFormat).format(this.common.momentDateFormat));
  }

  addRow() {
    let len = this.item.length == 0 ? 0 : this.item.length - 1;
    this.item.forEach(element => {
      element.selected = false;
    });
    this.item.push(
      <NonAvailabilityDetailsModel>{
        rowid: len,
        rcNonAvailabilityAvailTimings: new Array<nonWeekdayslot>(),
        selected: true
      }
    );
    this.selectedfromDate = "";
    this.selectedtoDate = "";
    this.AvailabilityDetailData(len + 1);
    this.selectIndex = len + 1;
  }

  removeRow() {
    if(this.selectIndex >= 0) {
      this.item.splice(this.selectIndex, 1);
      this.selectIndex = -1;
    }
  }

  IsValidDate(inputDate, fcName) {
    try {
      var dateobj = moment(inputDate, this.common.momentDateFormat);
      if (dateobj.isValid() === false) {
        this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
      } else {
        if (fcName === 'fromDate')
          this.changeFormDate(inputDate);
        else if (fcName === 'toDate')
          this.changeToDate(inputDate);
      }
    } catch {
      this.formGroup.controls[fcName].setErrors({ 'incorrect': true });
    }
  }

  _keyPress(event: any) {
    const pattern = /^[0-9]*$/;
    let inputChar = String.fromCharCode(event.charCode);

    if (!pattern.test(inputChar)) {
      /*-- invalid character, prevent input --*/
      event.preventDefault();
    }
  }

  onDateChange(datevalue, field, fieldName) {
    if (fieldName === "fromDate") { this.changeFormDate(datevalue); }
    else if (fieldName === "toDate") { this.changeToDate(datevalue); }
  }
}
