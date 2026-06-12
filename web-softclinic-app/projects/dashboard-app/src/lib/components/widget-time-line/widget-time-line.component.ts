import { Component, OnInit, Input } from '@angular/core';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-time-line',
  templateUrl: './widget-time-line.component.html',
  styleUrls: ['./widget-time-line.component.scss']
})
export class WidgetTimeLineComponent implements OnInit
{

  @Input()
  widgets: WidgetModel;

  constructor() { }

  ngOnInit() {
  }

}
