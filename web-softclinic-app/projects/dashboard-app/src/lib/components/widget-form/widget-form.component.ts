import { Component, OnInit, Input } from '@angular/core';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-form',
  templateUrl: './widget-form.component.html',
  styleUrls: ['./widget-form.component.scss']
})
export class WidgetFormComponent implements OnInit
{
  @Input()
  widgets: WidgetModel;

  constructor() { }

  ngOnInit() {
  }
}
