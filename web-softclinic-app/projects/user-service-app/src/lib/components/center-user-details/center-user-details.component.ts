import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { CenterUserModel } from '../../model/center-user-model';
import { SharedService } from '../../service/shared.service';

@Component({
  selector: 'user-center-user-details',
  templateUrl: './center-user-details.component.html',
  styleUrls: ['./center-user-details.component.scss']
})
export class CenterUserDetailsComponent implements OnInit {
  @Input() item: CenterUserModel = new CenterUserModel();
  centerData: any = [];
  selectedItems: Array<any> = [];
  dropdownSettings: IDropdownSettings = {};
  @Input() formGroup: FormGroup;
  submitted = false;
  ShowFilter = true;
  showAll = false;
  countryData: any;
  stateData: any;
  cityData: any;
  Bindformgroup() {
    this.formGroup = new FormGroup({
      Center: new FormControl(null)
    });
  }
  constructor(private sharedService: SharedService) { }

  ngOnInit(): void {
    if(!this.item) {
      this.item = new CenterUserModel();
    }
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "item_id",
      textField: "item_text",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
      allowSearchFilter: this.ShowFilter,
    };
    this.Bindformgroup();
    this.GetRoleList();
    this.bindAddressData();
  }
  GetRoleList(selecteCenter?: any) {
    this.sharedService.getCenterList().then((responses) => {
      var selectedItem = [];
      var data = responses as any;
      if(selecteCenter) {
        data.forEach((response, Index) => {
          if (selecteCenter.includes(response.item_id)) {
            selectedItem.push(response);
            responses.slice(Index);
          }
        });
        this.item.centerUsers = selectedItem;
      }
      this.centerData = responses;
      this.centerData.sort((a, b) => 0 - (a.item_text > b.item_text ? -1 : 1));
    });
  };
  addCity(name) {
    return name;
  }
  addState(name) {
    return name;
  }
  addCountry(name) {
    return name;
  }
  bindAddressData() {
    this.sharedService.getCountryList().then((response) => {
      this.countryData = response;
    });
    this.sharedService.getStateList().then((response) => {
      this.stateData = response;
    });
    this.sharedService.getCityList().then((response) => {
      this.cityData = response;
    });
  }
}