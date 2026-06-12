import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { OperationListComponent } from './operation-list/operation-list.component';

@Component({
  selector: 'ipd-operation-dashboard',
  templateUrl: './operation-dashboard.component.html',
  styleUrls: ['./operation-dashboard.component.css']
})
export class OperationDashboardComponent implements OnInit {

  @ViewChild('operationList', { static: false }) operationListComponent: OperationListComponent;
  dashboardOperationChanges: boolean = false;
  filterData: any = {
    hospitalId: '',
    departmentId: '',
    clinicId: '',
    doctorId: '',
    fromDate: '',
    toDate: '',
    operationStatus: ''
  };

  constructor() { }

  ngOnInit(): void {
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'A') {
      event.preventDefault();
      if (this.operationListComponent && this.operationListComponent.operationAdd) {
        this.operationListComponent.operationAdd.setOperationDate(new Date(), '', '', '', '', null);
      }
    } else if (event.altKey && event.shiftKey && event.key.toUpperCase() === 'S') {
      event.preventDefault();
      this.dashboardOperationChanges = !this.dashboardOperationChanges;
    } else if (event.altKey && event.shiftKey && (event.key === 'E' || event.key === 'e')) {
      event.preventDefault();
      this.onExportCSV(event);
    }
  }

  childComponentRefresh(event) {
    this.dashboardOperationChanges = !this.dashboardOperationChanges;
  }

  onFilterChange(filterData: any) {
    this.filterData = { ...filterData };
    setTimeout(() => {
      this.dashboardOperationChanges = !this.dashboardOperationChanges;
    });
  }

  onExportCSV(event: any) {
    if(this.operationListComponent) {
      this.operationListComponent.ExportCSV(event);
    }
  }

}
