import { Component, OnInit, Input } from '@angular/core';
import { faCheck, faTh, faTrash } from '@fortawesome/free-solid-svg-icons';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-task-list',
  templateUrl: './widget-task-list.component.html',
  styleUrls: ['./widget-task-list.component.scss']
})
export class WidgetTaskListComponent implements OnInit {
  faTh = faTh;
  faCheck = faCheck;
  faTrash = faTrash;
  @Input() widgets: WidgetModel;

  constructor() { }

  ngOnInit() { }
}
