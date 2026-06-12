import { Component, OnInit, Input } from '@angular/core';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-pie-graph',
  templateUrl: './widget-pie-graph.component.html',
  styleUrls: ['./widget-pie-graph.component.scss']
})
export class WidgetPieGraphComponent implements OnInit
{

  @Input()
  widgets: WidgetModel;

  constructor() { }

  ngOnInit() {
  }

}
