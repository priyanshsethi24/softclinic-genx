import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { IDropdownSettings } from 'ng-multiselect-dropdown';

@Component({
  selector: 'ins-contract-services',
  templateUrl: './contract-services.component.html',
  styleUrls: ['./contract-services.component.scss']
})
export class ContractServicesComponent implements OnInit {
  selectedtabIndex: any = 0;
  selectedtabIndexs: any = 0;
  formGroup: FormGroup;
  dropdownSettings: IDropdownSettings = {};
  weekdayslist = [
    "General",
    "Executive",
    "VIP"
  ]
  constructor(private router: Router) { }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      ContractCode: new FormControl(""),
      ContractName: new FormControl(""),
      SponsorName: new FormControl(""),
      DebtorName: new FormControl("")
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

  step = 0;
  setStep(index: number) {
    this.step = index;
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }
}
