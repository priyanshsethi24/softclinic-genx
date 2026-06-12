import { Component, OnInit, Input } from "@angular/core";
import { PatientdeathdetailModel } from "../../../models/patientdeathdetail-model";
import { PatientregistrationModel } from "../../../models/patientregistration-model";
import { ResourceTranslationService } from "pck-general-components";
import { FormGroup, Validators } from '@angular/forms';

@Component({
  selector: "psa-deathdetails",
  templateUrl: "./deathdetails.component.html",
  styleUrls: ["./deathdetails.component.scss"],
})
export class DeathdetailsComponent implements OnInit {
  @Input()
  item: PatientdeathdetailModel;
  @Input() patientDeathDetailformGroup: FormGroup;
  @Input() submitted: boolean;
  deathdisabled: boolean = true;

  constructor(public translationService: ResourceTranslationService) { }

  get f() {
    return this.patientDeathDetailformGroup.controls;
  }

  ngOnInit() {
    if (this.item.deathReason != "") { this.deathdisabled = true; }
    if(this.item.checkedDeceased) {
      this.deathdisabled = false;
    }
    this.ConditionalValidation();
  }

  isdeceasedChanged(item) {
    this.item.checkedDeceased = !item.checkedDeceased;
  }

  isdeathdisabledChanged(item, field) {
    if(field == "deceased") {
      this.item.deceased = !item.deceased;
      this.deathdisabled = !item.deceased;
      this.ConditionalValidation();
    }
  }

  ConditionalValidation() {
    if(this.deathdisabled == false) {
      //disabled
      this.patientDeathDetailformGroup.get("DateOfDeath").setValidators([
        Validators.required,
      ]);
      this.patientDeathDetailformGroup.get("DeathReason").setValidators([
        Validators.required,
      ]);
    } else if(this.deathdisabled == true) {
      //enabled
      this.patientDeathDetailformGroup.get("DateOfDeath").setValidators(null);
      this.patientDeathDetailformGroup.get("DeathReason").setValidators(null);
    }
    this.patientDeathDetailformGroup.get("DateOfDeath").updateValueAndValidity();
    this.patientDeathDetailformGroup.get("DeathReason").updateValueAndValidity();
    this.patientDeathDetailformGroup.updateValueAndValidity();
  }

  onDateChange(datevalue, fieldName) {
    if (fieldName === 'DateOfDeath')
      this.item.deceasedDatetime = datevalue;
  }
}
