import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, TableComponent } from 'pck-general-components';

@Component({
  selector: 'cpoe-other-orders',
  templateUrl: './other-orders.component.html',
  styleUrls: ['./other-orders.component.scss']
})
export class OtherOrdersComponent implements OnInit {
  @Output() OnSelectClick = new EventEmitter();
  assesementAndPlanList: CommonDropdownModel[] = [];
  constructor() { }

  ngOnInit() { }
  OnDivClick() {
    this.OnSelectClick.emit();
  }

}
