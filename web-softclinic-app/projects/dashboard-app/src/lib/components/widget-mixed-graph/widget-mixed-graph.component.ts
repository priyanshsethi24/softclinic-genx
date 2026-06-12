import { Component, OnInit, Input } from '@angular/core';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-mixed-graph',
  templateUrl: './widget-mixed-graph.component.html',
  styleUrls: ['./widget-mixed-graph.component.scss']
})
export class WidgetMixedGraphComponent implements OnInit {
  faArrowLeft = faArrowLeft;
  @Input() widgets: WidgetModel;

  constructor() { }

  ngOnInit() { }
}
