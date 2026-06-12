import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonDropdownModel, CommonMethod, TableComponent } from 'pck-general-components';

@Component({
  selector: 'cpoe-lab-results',
  templateUrl: './lab-results.component.html',
  styleUrls: ['./lab-results.component.scss']
})
export class LabResultsComponent implements OnInit {
  @Output() OnSelectClick = new EventEmitter();
  @Input() assesementAndPlan: any;
  assesementAndPlanList: CommonDropdownModel[] = [];
  constructor() { }

  ngOnInit() { }

  ngOnChanges(changes: SimpleChanges): void {
    console.log(this.assesementAndPlan);
  }
  OnDivClick() {
    this.OnSelectClick.emit();
  }
}
