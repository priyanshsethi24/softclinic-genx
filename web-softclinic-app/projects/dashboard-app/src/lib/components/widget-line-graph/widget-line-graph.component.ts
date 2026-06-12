import { Component, OnInit, Input } from '@angular/core';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-line-graph',
  templateUrl: './widget-line-graph.component.html',
  styleUrls: ['./widget-line-graph.component.scss']
})
export class WidgetLineGraphComponent implements OnInit
{

  @Input()
  widgets: WidgetModel;

  constructor() { }


  ngOnInit() {
  }
}
