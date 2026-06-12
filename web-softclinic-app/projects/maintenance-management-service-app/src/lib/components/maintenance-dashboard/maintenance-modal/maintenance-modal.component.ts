import { Component, Input, OnInit } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'maintenance-modal',
  templateUrl: './maintenance-modal.component.html',
  styleUrls: ['./maintenance-modal.component.css']
})
export class MaintenanceModalComponent implements OnInit {
  @Input() widgetId: string;
  @Input() widgetTitle: string;
  @Input() widgetData: any;
  @Input() chartData: any;
  @Input() colorScheme: any;

  constructor(public activeModal: NgbActiveModal) { }

  ngOnInit(): void { }

  closeModal(): void {
    this.activeModal.close();
  }

  /** Get status chip CSS class */
  getStatusChipClass(status: string): string {
    const classMap: Record<string, string> = {
      'PENDING': 'status-pending',
      'SCHEDULED': 'status-scheduled',
      'IN PROGRESS': 'status-in-progress',
      'COMPLETED': 'status-completed',
      'OVERDUE': 'status-overdue',
      'CANCELLED': 'status-cancelled',
      'ACTIVE': 'status-active',
      'INACTIVE': 'status-inactive',
      'ON HOLD': 'status-on-hold',
      'APPROVED': 'status-approved',
      'REJECTED': 'status-rejected',
      'DRAFT': 'status-draft',
      'REVIEW': 'status-review',
      'EXPIRED': 'status-expired',
      'RENEWED': 'status-renewed',
      'SUSPENDED': 'status-suspended',
      'TO BE DONE': 'status-to-be-done'
    };
    return classMap[status?.toUpperCase()] || 'status-default';
  }

}