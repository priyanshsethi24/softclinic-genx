import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { CommonMethod } from 'pck-general-components';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { Router } from '@angular/router';

@Component({
  selector: 'ins-general-information',
  templateUrl: './general-information.component.html',
  styleUrls: ['./general-information.component.scss']
})
export class GeneralInformationComponent implements OnInit {
  selectedtabIndex: any = 0;
  formGroup: FormGroup;
  dropdownSettings: IDropdownSettings = {};
  groupData: Array<{ isCheked: boolean, name: string }>;
  weekdayslist = [
    "General",
    "Executive",
    "VIP"
  ]
  constructor(public common: CommonMethod,
    private router: Router) { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      ContractCode: new FormControl(""),
      ContractName: new FormControl(""),
      SponsorName: new FormControl(""),
      DebtorName: new FormControl(""),
      WeekDaysList: new FormControl("")
    })
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: false,
      itemsShowLimit: 3,
      allowSearchFilter: false,
    };
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }
}
