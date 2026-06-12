import { Inject, Injectable } from '@angular/core';
import { MaintenanceManagementRestService } from './base/maintenance-management-rest.service';
import { HttpClient } from '@angular/common/http';
import { EnvironmentService } from 'pck-api';
import { ResourceTranslationService } from 'pck-general-components';
import { ScheduleDueTask, StatusOverview, TaskDetailBreakdown, TaskTypeBreakdown, TotalTasksData } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceDashboardService extends MaintenanceManagementRestService {

  constructor(
    @Inject(HttpClient) http: HttpClient,
    @Inject(EnvironmentService) public environmentData: EnvironmentService,
    @Inject(ResourceTranslationService) translationService: ResourceTranslationService
  ) {
    super(http, environmentData, translationService);
  }

  /**
   * Get total maintenance tasks with status breakdown
   * @param startDate - Start date in YYYY-MM-DD format (empty for all)
   * @param endDate - End date in YYYY-MM-DD format (empty for all)
   * @param selectedBranch - Branch IDs array or 'all' for all branches
   * @returns Promise<TotalTasksData> - Total tasks with status counts
   */
  getTotalTasks(startDate: string = '', endDate: string = '', selectedBranch?: any): Promise<TotalTasksData> {
    const path = `/MaintenanceDashboard/total-tasks/?startDate=${startDate}&endDate=${endDate}`;
    const branchIds = selectedBranch === 'all' ? [] : selectedBranch;

    return this.post<any>(path, branchIds).then(response => {
      const statusCounts = response?.statusCounts || [];
      return {
        totalTasks: response?.totalTasks || 0,
        statusCounts,
        active: statusCounts.find((s: any) => s.statusName === 'Pending')?.count || 0,
        completed: statusCounts.find((s: any) => s.statusName === 'Completed')?.count || 0,
        overdue: statusCounts.find((s: any) => s.statusName === 'Overdue')?.count || 0
      };
    });
  }

  /**
   * Get task breakdown by maintenance type
   * @param startDate - Start date in YYYY-MM-DD format (empty for all)
   * @param endDate - End date in YYYY-MM-DD format (empty for all)
   * @param selectedBranch - Branch IDs array or 'all' for all branches
   * @returns Promise<TaskTypeBreakdown[]> - Array of task types with counts
   */
  getTaskTypeBreakdown(startDate: string = '', endDate: string = '', selectedBranch?: any): Promise<TaskTypeBreakdown[]> {
    const path = `/MaintenanceDashboard/task-type-breakdown/?startDate=${startDate}&endDate=${endDate}`;
    const branchIds = selectedBranch === 'all' ? [] : selectedBranch;

    return this.post<any>(path, branchIds).then(response => {
      return (response?.taskTypes || []).map((item: any) => ({
        type: item.name || 'Unknown',
        count: item.count || 0
      }));
    });
  }

  /**
   * Get maintenance status overview statistics
   * @param startDate - Start date in YYYY-MM-DD format (empty for all)
   * @param endDate - End date in YYYY-MM-DD format (empty for all)
   * @param selectedBranch - Branch IDs array or 'all' for all branches
   * @returns Promise<StatusOverview[]> - Array of status counts
   */
  getStatusOverview(startDate: string = '', endDate: string = '', selectedBranch?: any): Promise<StatusOverview[]> {
    const path = `/MaintenanceDashboard/status-overview/?startDate=${startDate}&endDate=${endDate}`;
    const branchIds = selectedBranch === 'all' ? [] : selectedBranch;

    return this.post<any>(path, branchIds).then(response => {
      return (response?.statusCounts || []).map((item: any) => ({
        status: item.statusName || 'Unknown',
        count: item.count || 0
      }));
    });
  }

  /**
   * Get scheduled maintenance tasks that are due
   * @param startDate - Start date in YYYY-MM-DD format (empty for all)
   * @param endDate - End date in YYYY-MM-DD format (empty for all)
   * @param selectedBranch - Branch IDs array or 'all' for all branches
   * @returns Promise<ScheduleDueTask[]> - Array of due maintenance tasks
   */
  getScheduleDue(startDate: string = '', endDate: string = '', selectedBranch?: any): Promise<ScheduleDueTask[]> {
    const path = `/MaintenanceDashboard/schedule-due/?startDate=${startDate}&endDate=${endDate}`;
    const branchIds = selectedBranch === 'all' ? [] : selectedBranch;

    return this.post<any>(path, branchIds).then(response => {
      return (response?.dueMaintenance || []).map((item: any) => ({
        taskId: item.taskId || '',
        equipmentId: item.equipmentId || '',
        taskName: item.taskName || 'Maintenance Task',
        dueDate: new Date(item.dueDate),
        statusName: item.statusName || 'Pending'
      }));
    });
  }

  /**
   * Get detailed task breakdown with dynamic status counts
   * @param startDate - Start date in YYYY-MM-DD format (empty for all)
   * @param endDate - End date in YYYY-MM-DD format (empty for all)
   * @param selectedBranch - Branch IDs array or 'all' for all branches
   * @returns Promise<TaskDetailBreakdown[]> - Array of tasks with status breakdowns
   */
  getTaskDetailBreakdown(startDate: string = '', endDate: string = '', selectedBranch?: any): Promise<TaskDetailBreakdown[]> {
    const path = `/MaintenanceDashboard/task-detail-breakdown/?startDate=${startDate}&endDate=${endDate}`;
    const branchIds = selectedBranch === 'all' ? [] : selectedBranch;

    return this.post<any>(path, branchIds).then(response => {
      return (response?.taskDetails || []).map((item: any) => ({
        taskName: item.taskName || 'Unknown Task',
        totalCount: item.totalCount || 0,
        statusCounts: item.statusCounts || []
      }));
    });
  }
}