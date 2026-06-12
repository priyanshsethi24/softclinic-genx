import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'maintenance-dashboard-widget',
  templateUrl: './dashboard-widget.component.html',
  styleUrls: ['./dashboard-widget.component.css']
})
export class DashboardWidgetComponent {

  @Input() title: string = '';
  @Input() widgetId: string = '';
  @Input() maximized: boolean = false;
  @Input() loading: boolean = false;

  @Output() maximize = new EventEmitter<string>();
  @Output() minimize = new EventEmitter<void>();

  onMaximize(): void {
    this.maximize.emit(this.widgetId);
  }

  onMinimize(): void {
    this.minimize.emit();
  }
}