import { Component, OnInit, Input } from '@angular/core';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-card-four-square',
  templateUrl: './widget-card-four-square.component.html',
  styleUrls: ['./widget-card-four-square.component.scss']
})
export class WidgetCardFourSquareComponent implements OnInit
{

  @Input()
  widgets: WidgetModel[];
  constructor() {
  }
  ngOnInit() {
  }
}
