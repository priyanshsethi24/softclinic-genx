import { Component, OnInit, Input, ViewChild, TemplateRef } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { FormGroup, Validators, FormControl } from '@angular/forms';
import { ResourceTranslationService } from 'pck-general-components';
import { AppointmentSlotTypeModel } from '../../../../models/appointment-slot-type-model';
import { AvailabilityDetailsModel, weekdayslot, availabilityslotTimings, modalItem, days } from '../../../../models/availability-details-model';


@Component({
  selector: 'psa-availability-details',
  templateUrl: './availability-details.component.html',
  styleUrls: ['./availability-details.component.scss']
})
export class AvailabilityDetailsComponent implements OnInit {
  @ViewChild('modalContent', { static: true }) modalContent: TemplateRef<any>;

  @Input() item: AvailabilityDetailsModel;
  @Input() slotTypesData: AppointmentSlotTypeModel[];
  @Input() availabilityDetailsformGroup: FormGroup;

  modalItem: modalItem = new modalItem();
  ModalformGroup = new FormGroup({
    fromTime: new FormControl("", Validators.required),
    toTime: new FormControl("", Validators.required),
    minSlot: new FormControl("", Validators.required),
    maxSlot: new FormControl("", Validators.required),
    weekdays: new FormControl("", Validators.required),
    waitList: new FormControl(null)
  });
  submitted: boolean = false;
  monday: string = "";
  tuesday: string = "";
  wednesday: string = "";
  thursday: string = "";
  friday: string = "";
  saturday: string = "";
  sunday: string = "";
  modalWeekDays = [{
    id: "monday",
    // name: "Monday", 
    name: this.monday = this.translationService.translate("Common.Monday"),
    displayName: "Monday"
  }, {
    id: "tuesday",
    //  name: "Tuesday",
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
    //  name: "Friday",
    name: this.friday = this.translationService.translate("Common.Friday"),
    displayName: "Friday"
  }, {
    id: "saturday",
    // name: "Saturday",
    name: this.saturday = this.translationService.translate("Common.Saturday"),
    displayName: "Saturday"
  }, {
    id: "sunday",
    //  name: "Sunday", 
    name: this.sunday = this.translationService.translate("Common.Sunday"),
    displayName: "Sunday"
  }]
  activeDayIsOpen: boolean = true;
  Modalday: string;
  ModalSlot: string;
  dropdownSettings: IDropdownSettings = {};
  showAll = true;
  ShowFilter = true;
  check: boolean = true;

  constructor(private modal: NgbModal,
    public translationService: ResourceTranslationService
  ) { }

  ngOnInit() {
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: true,
      idField: 'id',
      textField: 'displayName',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      enableCheckAll: this.showAll,
      itemsShowLimit: 7
    };
    if(this.item.rcAvailabilityTimings.length === 0) {
      this.AvailabilityDetailData();
    }
  }

  AvailabilityDetailData() {
    this.modalWeekDays.forEach(element => {
      let slottypelist = new Array<availabilityslotTimings>();
      this.slotTypesData.forEach(slot => {
        slottypelist.push({
          name: slot.displayName,
          fromTime: slot.fromTime.toString(),
          toTime: slot.toTime.toString(),
          minSlot: "",
          maxSlot: "",
          waitList: "",
          active: false,
          validatefromTime: slot.fromTime.toString(),
          validateToTime: slot.toTime.toString()
        });
      });
      this.item.rcAvailabilityTimings.push(<weekdayslot>{ day: element.name, slotTypes: slottypelist }
      );
    });
  }

  OpenModalPopup(day, slot, fromTime, toTime) {
    this.Modalday = day;
    this.ModalSlot = slot;
    this.modalItem.days = new Array<days>();
    this.modalItem.slotTimings = new availabilityslotTimings;
    this.modalItem.slotTimings.fromTime = fromTime;
    this.modalItem.slotTimings.toTime = toTime;
    this.modalItem.days.push(<days>{ id: day.toLowerCase(), name: day, displayName: day });
    this.modalItem.slotTimings.name = slot;
    this.modal.open(this.modalContent, { size: 'lg' });
  }

  closeOpenMonthViewDay() {
    this.activeDayIsOpen = false;
  }

  get f() {
    return this.ModalformGroup.controls;
  }

  submit() {
    this.submitted = true;

    if(this.ModalformGroup.invalid) {
      return;
    }
    var moulos = parseInt(this.modalItem.slotTimings.maxSlot) % parseInt(this.modalItem.slotTimings.minSlot);
    if(moulos != 0) {
      this.ModalformGroup.controls["maxSlot"].setErrors({ 'incorrect': true });
      this.ModalformGroup.updateValueAndValidity();
      return;
    } else {
      this.ModalformGroup.controls["maxSlot"].setErrors(null);
      this.ModalformGroup.updateValueAndValidity();

    }
    this.submitted = false;
    this.modalItem.days.forEach(element => {
      let index = this.item.rcAvailabilityTimings.findIndex(f => f.day.toLowerCase().toString() == element.id.toLowerCase().toString());
      let slotIndex = this.item.rcAvailabilityTimings[index].slotTypes.findIndex(f => f.name == this.ModalSlot);
      this.item.rcAvailabilityTimings[index].slotTypes[slotIndex] = this.modalItem.slotTimings;
    });
    this.modal.dismissAll();
  }

  onTimeValueChangePopup(field) {
    this.modalItem[field.text] = field.value;
  }

  onTextValueChangePopup(field) {
    this.modalItem[field.text] = field.value;
  }

  onTimeValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
  }

  onStatusSet(event) {
    if(event.minSlot || event.maxSlot || event.waitList) {
      event.active = true;
    }
    else {
      event.active = false;
    }
  }
}
