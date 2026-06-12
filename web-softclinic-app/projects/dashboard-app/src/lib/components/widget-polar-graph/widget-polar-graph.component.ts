import { Component, OnInit, Input } from '@angular/core';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-polar-graph',
  templateUrl: './widget-polar-graph.component.html',
  styleUrls: ['./widget-polar-graph.component.scss']
})
export class WidgetPolarGraphComponent implements OnInit
{

  @Input()
  widgets: WidgetModel;


  constructor() { }

  ngOnInit() { }

  // events
  public chartClicked({
    event,
    active
  }: {
    event: MouseEvent;
    active: {}[];
  }): void
  {
    console.log(event, active);
  }

  public chartHovered({
    event,
    active
  }: {
    event: MouseEvent;
    active: {}[];
  }): void
  {
    console.log(event, active);
  }
}
