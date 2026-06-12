import { Component, OnInit, Input } from '@angular/core';
import { faCalendarAlt, faTh } from '@fortawesome/free-solid-svg-icons';
import { WidgetModel } from '../../model/dashboard-model';

@Component({
  selector: 'widget-chat-box',
  templateUrl: './widget-chat-box.component.html',
  styleUrls: ['./widget-chat-box.component.scss']
})
export class WidgetChatBoxComponent implements OnInit {
  faTh = faTh;
  faCalendarAlt = faCalendarAlt;
  @Input() widgets: WidgetModel;
  todayDate: Date = new Date();

  constructor() { }

  ngOnInit() { }
}
