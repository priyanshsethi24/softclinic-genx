import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, InlineEditableTableComponent } from 'pck-general-components';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'cmn-billing-class',
  templateUrl: './billing-class.component.html',
  styleUrls: ['./billing-class.component.css']
})
export class BillingClassComponent implements OnInit {
  // @ViewChild('billingClassDetails', { static: true }) public DoctorDetail: InlineEditableTableComponent;
  bedClassData: CommonDropdownModel[] = [];

  @ViewChild('stateTable', { static: true }) public tableComponent: InlineEditableTableComponent;
  @Output() itemDataChange = new EventEmitter<CommonDropdownModel[]>();
  // itemData: CommonDropdownModel[];
  selectedIds: Set<string> = new Set();

  constructor(public commonMethod: CommonMethod,
    public sharedService: SharedService,
  ) { }

  ngOnInit(): void {
    this.sharedService.BedclassOdata("", " ").then((response) => {
      this.bedClassData = response.value;
      // this.bedClassData.forEach((item) => {
      //   const foundItem = this.itemData.find((i) => i.id === item.id);
      //   if(foundItem) {
      //     item. = foundItem.status;
      //   } else {
      //     item.selectAll = false;
      //   }
      // });
    }).then(() => {
      this.tableComponent.bind(() => new Promise((resolve, reject) => {
        resolve(this.bedClassData);
      }));
      this.tableComponent.refresh();
    });
  }

  onCheckboxChange(bedClass, isChecked: boolean) {
    const checked = (event.target as HTMLInputElement).checked;

    if(checked) {
      this.selectedIds.add(bedClass.id);
    } else {
      this.selectedIds.delete(bedClass.id);
    }
    const selectedItems = this.bedClassData.filter(item => this.selectedIds.has(item.id));
    this.itemDataChange.emit(this.selectedIds.size > 0 ? selectedItems : []);
  }

  // getBedClassName(id: string) {
  //   if(id === undefined) {
  //     return;
  //   } else {
  //     var bedclass;
  //     if(this.bedClassData.length > 0) {
  //       bedclass = this.bedClassData.find(x => x.id === id) ? this.bedClassData.find(x => x.id === id).displayName : "";
  //     }
  //     return bedclass;
  //   }
  // }

}
