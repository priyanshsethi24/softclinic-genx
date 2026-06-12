import { Component, HostListener, OnInit } from '@angular/core';
import { CommonDropdownModel } from 'pck-general-components';
import { ComplaintService } from '../../services/complaint.service';
import { SharedService } from '../../services/shared.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ComplaintStatusModalComponent } from './complaint-status-modal/complaint-status-modal.component';

@Component({
  selector: 'complaint-complaint-dashboard',
  templateUrl: './complaint-dashboard.component.html',
  styleUrls: ['./complaint-dashboard.component.css']
})
export class ComplaintDashboardComponent implements OnInit {
  selectedCategory = '';
  selectedStatus = '';
  selectedPriority = '';
  formDate = '';
  toDate = '';

  categoryList: CommonDropdownModel[] = [];
  statusList: CommonDropdownModel[] = [];

  dashboardData = {
    totalToday: 0,
    totalWeek: 0,
    totalMonth: 0,
    totalOverall: 0,
    openComplaints: 0,
    inProgressComplaints: 0,
    closedComplaints: 0,
    overdueComplaints: 0,
    assignedComplaints: 0,
    resolvedComplaints: 0,
    priorityWise: [
      { name: 'Low', count: 0 },
      { name: 'Medium', count: 0 },
      { name: 'High', count: 0 },
      { name: 'Critical', count: 0 }
    ],
    departmentWise: [],
    userWise: []
  };

  constructor(
    private complaintService: ComplaintService,
    private sharedService: SharedService,
    private modalService: NgbModal
  ) { }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (document.querySelector('.modal.show')) return;
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.applyFilters();
    } else if (event.altKey && event.shiftKey && event.code === 'KeyX') {
      event.preventDefault();
      this.onClearClick();
    }
  }

  ngOnInit(): void {
    this.getDropdownData();
    this.loadDashboardData();
  }

  getDropdownData() {
    const getCategoryList = this.complaintService.getComplaintCategoryEnum();
    const getStatusList = this.complaintService.getComplaintStatusEnum();

    Promise.all([getCategoryList, getStatusList]).then(([categoryResponse, statusResponse]) => {
      this.categoryList = categoryResponse;
      this.statusList = statusResponse;
      console.log(categoryResponse, statusResponse);
      this.categoryList.forEach(
        (item) =>
          (item.displayName = item.displayName?.trim() || item.name || item.id),
      );
      this.statusList.forEach(
        (item) =>
          (item.displayName = item.displayName?.trim() || item.name || item.id),
      );
    });
  }

  loadDashboardData() {
    this.complaintService.getDashboardData(
      this.selectedCategory,
      this.selectedPriority,
      this.formDate,
      this.toDate
    ).then((response: any) => {
      if (response?.body) {
        this.dashboardData = {
          totalToday: response.body.totalToday || 0,
          totalWeek: response.body.totalWeek || 0,
          totalMonth: response.body.totalMonth || 0,
          totalOverall: response.body.totalOverall || 0,
          openComplaints: response.body.openComplaints || 0,
          assignedComplaints: response.body.assignedComplaints || 0,
          inProgressComplaints: response.body.inProgressComplaints || 0,
          closedComplaints: response.body.closedComplaints || 0,
          resolvedComplaints: response.body.resolvedComplaints || 0,
          overdueComplaints: 0,
          priorityWise: response.body.priorityWise || [],
          departmentWise: response.body.departmentWise || [],
          userWise: response.body.userWise || []
        };
        this.fetchUserNames();
      }
    }).catch(error => {
      console.error('Error loading dashboard data:', error);
    });
  }

  fetchUserNames() {
    if (this.dashboardData.userWise && this.dashboardData.userWise.length > 0) {
      const userIds = this.dashboardData.userWise.map(u => u.name);
      this.sharedService.fetchOdata(
        userIds.map(id => `id eq ${id}`).join(' or '),
        'id,name,displayName',
        true
      ).then((employees: any) => {
        if (employees?.value) {
          this.dashboardData.userWise.forEach(user => {
            const emp = employees.value.find(e => e.id === user.name);
            if (emp) {
              user.name = emp.displayName || emp.name || user.name;
            }
          });
        }
      }).catch(err => {
        console.error('Error fetching employee names:', err);
      });
    }
  }

  applyFilters() {
    this.loadDashboardData();
  }

  onRefresh() {
    this.loadDashboardData();
  }

  onClearClick() {
    this.selectedCategory = '';
    this.selectedStatus = '';
    this.selectedPriority = '';
    this.formDate = '';
    this.toDate = '';
    this.loadDashboardData();
  }

  openStatusModal(status: string, title: string) {
    const modalRef = this.modalService.open(ComplaintStatusModalComponent, { size: 'lg' });
    modalRef.componentInstance.status = status;
    modalRef.componentInstance.title = title;
  }
}
