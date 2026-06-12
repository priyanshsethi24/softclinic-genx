import { AfterViewInit, Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { DashboardFilter, ScheduleDueTask, StatusOverview, TaskDetailBreakdown, TaskTypeBreakdown, TotalTasksData, WidgetConfig } from '../../models/dashboard.model';
import { MaintenanceDashboardService } from '../../services/maintenance-dashboard.service';
import { CommonMethod } from 'pck-general-components';
import moment from 'moment';
import { SharedService } from '../../services/shared.service';
import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { MaintenanceModalComponent } from './maintenance-modal/maintenance-modal.component';

// Google Charts declaration
declare var google: any;

@Component({
  selector: 'maintenance-maintenance-dashboard',
  templateUrl: './maintenance-dashboard.component.html',
  styleUrls: ['./maintenance-dashboard.component.css']
})
export class MaintenanceDashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  private destroy$ = new Subject<void>();

  // ===========================================
  // FORM & FILTER PROPERTIES
  // ===========================================

  /** Reactive form for dashboard filters */
  dashboardForm: FormGroup;

  /** Main filter object for API calls */
  filter: DashboardFilter = {
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    endDate: new Date()
  };

  /** Currently selected duration option */
  selectedDuration = 'all';

  /** Date selection properties */
  selectedStartDate: Date | null = null;
  selectedEndDate: Date | null = null;
  isCustomDatePicker = false;

  facilityId: string;

  /** Duration options for dropdown filter */
  readonly durationOptions = [
    { value: 'all', display: 'All' },
    { value: 'currentWeek', display: 'Current Week' },
    { value: 'previousWeek', display: 'Previous Week' },
    { value: 'currentMonth', display: 'Current Month' },
    { value: 'previousMonth', display: 'Previous Month' },
    { value: 'currentYear', display: 'Current Year' },
    { value: 'previousYear', display: 'Previous Year' },
    { value: 'custom', display: 'Custom' }
  ];
  servicesData: any[] = [];
  item = {
    serviceIds: ''
  };
  showAll = true;
  dropdownSettings: any;
  itemList: any[] = [];

  // ===========================================
  // BRANCH SELECTION PROPERTIES
  // ===========================================

  /** Currently selected branch IDs */
  selectedService: any[] = [];

  /** Selected branch names for display */
  selectedItemName: any[] = [];

  /** Flag indicating if all branches are selected */
  isAllSelectService = true;

  // ===========================================
  // DASHBOARD DATA PROPERTIES
  // ===========================================

  /** Total tasks summary data */
  totalTasksData: TotalTasksData | null = null;

  /** Task breakdown by type data */
  taskTypeData: TaskTypeBreakdown[] = [];

  /** Status overview data */
  statusData: StatusOverview[] = [];

  /** Scheduled maintenance due data */
  scheduleDueData: ScheduleDueTask[] = [];

  /** Detailed task breakdown data */
  taskDetailData: TaskDetailBreakdown[] = [];

  // ===========================================
  // UI STATE PROPERTIES
  // ===========================================

  /** Global loading state */
  loading = false;

  /** Individual widget loading states */
  widgetLoading: Record<string, boolean> = {
    'total-tasks': false,
    'task-breakdown': false,
    'status-overview': false,
    'schedule-due': false,
    'task-detail': false
  };

  /** Currently maximized widget ID */
  maximizedWidget: string | null = null;

  /** Chart/table view toggle states */
  chartMode: Record<string, boolean> = {
    'task-breakdown': true,
    'status-overview': true
  };

  noDataMessage = 'Data Not Found';

  // ===========================================
  // WIDGET CONFIGURATION
  // ===========================================

  /** Widget layout and configuration - 2 widgets per row */
  readonly widgets: WidgetConfig[] = [
    { id: 'total-tasks', title: 'Total Preventive Maintenance Tasks', type: 'counter', position: { x: 0, y: 0 }, size: { width: 6, height: 3 }, maximized: false },
    { id: 'schedule-due', title: 'Maintenance Schedule Due', type: 'table', position: { x: 6, y: 0 }, size: { width: 6, height: 4 }, maximized: false },
    { id: 'status-overview', title: 'Maintenance Status Overview', type: 'bar-chart', position: { x: 0, y: 3 }, size: { width: 6, height: 4 }, maximized: false },
    { id: 'task-breakdown', title: 'Task Breakdown by Type', type: 'pie-chart', position: { x: 6, y: 3 }, size: { width: 6, height: 4 }, maximized: false },
    { id: 'task-detail', title: 'Task Detail Breakdown', type: 'table', position: { x: 0, y: 7 }, size: { width: 12, height: 4 }, maximized: false }
  ];

  /** Table column configuration */
  readonly displayedColumns = ['vehicleName', 'taskName', 'dueDate', 'status'];

  // ===========================================
  // CHART CONFIGURATION PROPERTIES
  // ===========================================

  /** Chart color schemes */
  pieChartColorScheme = {
    domain: ['#4CAF50', '#9C27B0', '#FF5722', '#2196F3', '#FF9800', '#607D8B', '#E91E63', '#00BCD4']
  };
  
  barChartColorScheme = {
    domain: ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#43e97b']
  };

  /** Chart display options */
  showLegend = true;
  showLabels = true;
  showXAxis = true;
  showYAxis = true;

  /** Chart data for ngx-charts */
  taskTypeChartData: any[] = [];
  statusChartData: any[] = [];
  taskDetailChartData: any[] = [];

  // ===========================================
  // CONSTRUCTOR & LIFECYCLE HOOKS
  // ===========================================

  constructor(
    private dashboardService: MaintenanceDashboardService,
    private fb: FormBuilder,
    private sharedService: SharedService,
    public common: CommonMethod,
    private modalService: NgbModal
  ) {
    this.initializeForm();
    // this.subscribeToBranchChanges();
  }

  ngOnInit(): void {
    this.facilityId = this.common.getTokenValue("FacilityIds");
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 2,
      allowSearchFilter: true,
    };

    this.initializeDates();
    this.loadServiceData();

    // Load dashboard data after branch data is ready
    setTimeout(() => {
      if (!this.selectedService?.length) {
        this.setDefaultBranch();
      }
      this.loadDashboardData();
    }, 1000);
  }

  ngAfterViewInit(): void {
    this.initializeGoogleCharts();
  }

  ngOnDestroy(): void {
    this.destroy$.next(undefined);
    this.destroy$.complete();
  }

  @HostListener('window:resize', ['$event'])
  onResize(): void {
    setTimeout(() => {
      if (this.chartMode['task-breakdown']) {
        this.drawTaskTypeChart();
      }
      this.drawStatusChart();
      this.drawTaskDetailChart();
    }, 100);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardShortcut(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyS') {
      event.preventDefault();
      this.onSearch();
    }
  }

  // ===========================================
  // INITIALIZATION METHODS
  // ===========================================

  /** Initialize reactive form with validators and change listeners */
  private initializeForm(): void {
    this.dashboardForm = this.fb.group({
      duration: [this.selectedDuration],
      startDate: [],
      endDate: [],
      branch: []
    });

    // Subscribe to date changes for validation
    this.dashboardForm.controls['startDate'].valueChanges.subscribe(value => {
      if (value && typeof value === 'string' && value.length >= 8) {
        const momentDate = ((moment as any).default || moment)(value, ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'], true);
        if (momentDate.isValid()) {
          this.selectedStartDate = momentDate.toDate();
        }
      }
    });

    this.dashboardForm.controls['endDate'].valueChanges.subscribe(value => {
      if (value && typeof value === 'string' && value.length >= 8) {
        const momentDate = ((moment as any).default || moment)(value, ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'], true);
        if (momentDate.isValid()) {
          this.selectedEndDate = momentDate.toDate();
        }
      }
    });

    // Set initial date range
    const dates = this.getStartEndDate('all');
    this.selectedStartDate = dates.startDate;
    this.selectedEndDate = dates.endDate;
  }

  /** Subscribe to branch list changes from shared service */
  private subscribeToBranchChanges(): void {
    this.sharedService.branchListRightsWise.subscribe(data => {
      this.servicesData = data || [];
      this.selectedService = this.servicesData.map(obj => obj?.id);
      this.selectedItemName = this.servicesData.map(obj => obj?.name);
      this.isAllSelectService = true;
    });
  }

  /** Initialize date range based on selected duration */
  private initializeDates(): void {
    const dates = this.getStartEndDate(this.selectedDuration);
    this.selectedStartDate = dates.startDate;
    this.selectedEndDate = dates.endDate;
    this.filter.startDate = this.selectedStartDate;
    this.filter.endDate = this.selectedEndDate;
  }

  /** Initialize Google Charts library */
  private initializeGoogleCharts(): void {
    // loader.js is only fetched by index.html's connectivity probe when the
    // workstation has internet. On LAN-only installs `google` stays undefined
    // and charts quietly skip rendering instead of throwing.
    const tryInit = (attemptsLeft: number) => {
      const g = (window as any).google;
      if (g?.visualization) { this.renderCharts(); return; }
      if (g?.charts?.load) {
        g.charts.load('current', { packages: ['corechart'] });
        g.charts.setOnLoadCallback(() => this.renderCharts());
        return;
      }
      if (attemptsLeft > 0) setTimeout(() => tryInit(attemptsLeft - 1), 500);
    };
    tryInit(6);
  }

  onItemSelect(item: any, select: boolean) {
    console.log('===>', item)
  }

  // ===========================================
  // DATA LOADING METHODS
  // ===========================================

  /** Load branch data with user permissions */
  private loadServiceData(): void {
    // this.sharedService.getfacilitylist("", "").
    // if (this.branchList?.length && !localStorage.getItem('isUpdateBranch')) {
    //   return;
    // }

    // const userId = this.common.getTokenValue("UserId");
    this.sharedService.getfacilitylist('', '').then((response: any) => {
      this.servicesData = response?.value || [];
      if (!this.servicesData.length) {
        this.setDefaultBranch();
      } else {
        this.selectedService = this.servicesData.map(obj => obj?.id);
        this.selectedItemName = this.servicesData.map(obj => obj?.name || obj?.displayName);
        this.isAllSelectService = true;
      }
    }).catch((error) => {
      this.handleBranchLoadError(error);
    });
  }

  /** Load all dashboard data from API */
  private loadDashboardData(): void {
    // Set individual widget loading states
    this.widgetLoading['total-tasks'] = true;
    this.widgetLoading['task-breakdown'] = true;
    this.widgetLoading['status-overview'] = true;
    this.widgetLoading['schedule-due'] = true;
    this.widgetLoading['task-detail'] = true;

    const branchParam = this.isAllSelectService ? 'all' : this.selectedService;
    const { formattedStartDate, formattedEndDate } = this.getFormattedDates();

    // Load total tasks
    this.dashboardService.getTotalTasks(formattedStartDate, formattedEndDate, branchParam)
      .then(data => {
        this.totalTasksData = data;
        this.widgetLoading['total-tasks'] = false;
      })
      .catch(() => this.widgetLoading['total-tasks'] = false);

    // Load task breakdown
    this.dashboardService.getTaskTypeBreakdown(formattedStartDate, formattedEndDate, branchParam)
      .then(data => {
        this.taskTypeData = data || [];
        this.taskTypeChartData = this.transformTaskTypeDataForChart(this.taskTypeData);
        this.widgetLoading['task-breakdown'] = false;
      })
      .catch(() => this.widgetLoading['task-breakdown'] = false);

    // Load status overview
    this.dashboardService.getStatusOverview(formattedStartDate, formattedEndDate, branchParam)
      .then(data => {
        this.statusData = data || [];
        this.statusChartData = this.transformStatusDataForChart(this.statusData);
        this.widgetLoading['status-overview'] = false;
      })
      .catch(() => this.widgetLoading['status-overview'] = false);

    // Load schedule due
    this.dashboardService.getScheduleDue(formattedStartDate, formattedEndDate, branchParam)
      .then(data => {
        this.getItemName(data);
        this.widgetLoading['schedule-due'] = false;
      })
      .catch(() => this.widgetLoading['schedule-due'] = false);

    // Load task detail
    this.dashboardService.getTaskDetailBreakdown(formattedStartDate, formattedEndDate, branchParam)
      .then(data => {
        this.taskDetailData = data || [];
        this.taskDetailChartData = this.transformTaskDetailDataForChart(this.taskDetailData);
        this.widgetLoading['task-detail'] = false;
      })
      .catch(() => this.widgetLoading['task-detail'] = false);
  }

  getItemName(scheduleDue) {
    let itemIds = scheduleDue.map(obj => obj?.equipmentId);
    this.sharedService.getItemsDetailsByIds(itemIds).then(res => {
      this.itemList = res;
      scheduleDue.forEach((obj) => {
        let item = res.find((x) => x.id === obj.equipmentId);
        obj.equipmentName = item?.name;
      });
      this.scheduleDueData = scheduleDue;
    })
  }

  // ===========================================
  // EVENT HANDLERS
  // ===========================================

  /** Handle duration selection changes */
  onSelectionChange(event: any, fieldType: string): void {
    if (fieldType !== 'duration') return;

    this.isCustomDatePicker = false;
    this.selectedDuration = event?.value;

    // Clear form controls when duration changes
    this.dashboardForm.get('startDate')?.setValue(null);
    this.dashboardForm.get('endDate')?.setValue(null);

    if (event?.value === 'custom') {
      this.setupCustomDatePicker();
    } else {
      this.setupPredefinedDateRange(event?.value);
    }

    this.dashboardForm.get('startDate')?.updateValueAndValidity();
    this.dashboardForm.get('endDate')?.updateValueAndValidity();
  }

  /** Handle date picker selection */
  onDateSelect(event: any, type: string): void {
    if (type === 'startDate') {
      this.selectedStartDate = event ? new Date(event) : null;
      this.filter.startDate = this.selectedStartDate;
    } else {
      this.selectedEndDate = event ? new Date(event) : null;
      this.filter.endDate = this.selectedEndDate;
    }
  }

  /** Handle branch selection changes */
  selecteBranch(event: any): void {
    this.selectedService = event || [];
    this.isAllSelectService = this.servicesData?.length === this.selectedService?.length;
  }

  /** Execute dashboard search with current filters */
  onSearch(): void {
    this.loadDashboardData();
  }

  // ===========================================
  // WIDGET MANAGEMENT METHODS
  // ===========================================

  /** Maximize a widget to full screen */
  maximizeWidget(widgetId: string): void {
    const modalRef: NgbModalRef = this.modalService.open(MaintenanceModalComponent, {
      size: 'xl',
      backdrop: 'static',
      keyboard: false
    });

    const widget = this.widgets.find(w => w.id === widgetId);
    modalRef.componentInstance.widgetId = widgetId;
    modalRef.componentInstance.widgetTitle = widget?.title || 'Widget Details';
    
    // Pass appropriate data based on widget type
    switch (widgetId) {
      case 'total-tasks':
        modalRef.componentInstance.widgetData = this.totalTasksData;
        break;
      case 'task-breakdown':
        modalRef.componentInstance.chartData = this.taskTypeChartData;
        modalRef.componentInstance.colorScheme = this.pieChartColorScheme;
        break;
      case 'status-overview':
        modalRef.componentInstance.chartData = this.statusChartData;
        modalRef.componentInstance.colorScheme = this.barChartColorScheme;
        break;
      case 'schedule-due':
        modalRef.componentInstance.widgetData = this.scheduleDueData;
        break;
      case 'task-detail':
        modalRef.componentInstance.chartData = this.taskDetailChartData;
        modalRef.componentInstance.colorScheme = this.barChartColorScheme;
        break;
    }
  }

  /** Minimize widget back to normal size */
  minimizeWidget(): void {
    const previousMaximized = this.maximizedWidget;
    this.maximizedWidget = null;

    // Only redraw specific charts that were maximized to prevent layout issues
    setTimeout(() => {
      if (previousMaximized === 'task-breakdown') {
        this.drawTaskTypeChart();
      } else if (previousMaximized === 'status-overview') {
        this.drawStatusChart();
      } else if (previousMaximized === 'task-detail') {
        this.drawTaskDetailChart();
      }
    }, 100);
  }

  /** Handle widget drag and drop reordering */
  onWidgetDrop(event: CdkDragDrop<WidgetConfig[]>): void {
    moveItemInArray(this.widgets, event.previousIndex, event.currentIndex);
  }

  /** Check if widget should take full width */
  isFullWidthWidget(widget: WidgetConfig): boolean {
    return widget.id === 'task-detail';
  }

  /** Track widgets by ID for ngFor performance */
  trackByWidgetId(index: number, widget: WidgetConfig): string {
    return widget.id;
  }

  /** Toggle between chart and list view for widgets */
  toggleChartMode(widgetId: string): void {
    this.chartMode[widgetId] = !this.chartMode[widgetId];

    // Redraw charts when switching to chart mode
    if (this.chartMode[widgetId]) {
      setTimeout(() => {
        if (widgetId === 'task-breakdown') {
          this.drawTaskTypeChart();
        } else if (widgetId === 'status-overview') {
          this.drawStatusChart();
        }
      }, 100);
    }
  }

  /** Refresh individual widget data */
  refreshWidget(widgetId: string): void {
    this.widgetLoading[widgetId] = true;

    const refreshActions: Record<string, () => Promise<void>> = {
      'total-tasks': () => this.refreshTotalTasks(),
      'task-breakdown': () => this.refreshTaskBreakdown(),
      'status-overview': () => this.refreshStatusOverview(),
      'schedule-due': () => this.refreshScheduleDue(),
      'task-detail': () => this.refreshTaskDetail()
    };

    const refreshAction = refreshActions[widgetId];
    if (refreshAction) {
      refreshAction().finally(() => {
        this.widgetLoading[widgetId] = false;
      });
    }
  }

  // ===========================================
  // CHART RENDERING METHODS
  // ===========================================

  /** Render all charts */
  private renderCharts(): void {
    this.drawTaskTypeChart();
    this.drawStatusChart();
    this.drawTaskDetailChart();
  }

  /** Draw task type breakdown pie chart */
  drawTaskTypeChart(): void {
    if (!google?.visualization || !this.taskTypeData?.length) return;

    const total = this.getTotalTasks();
    const chartData: any[] = [['Task Type', 'Count']];

    this.taskTypeData.forEach(item => {
      if (item.count > 0) {
        const percentage = ((item.count / total) * 100).toFixed(1);
        chartData.push([`${item.type} - ${item.count}\n${percentage}%`, item.count]);
      }
    });

    if (chartData.length <= 1) return;

    const data = google.visualization.arrayToDataTable(chartData);
    const options = {
      is3D: false,
      pieSliceText: 'none',
      chartArea: { width: '70%', height: '70%', top: '10%', left: '15%' },
      legend: {
        position: 'labeled',
        textStyle: { fontSize: 11, color: '#333' }
      },
      tooltip: { text: 'both' },
      sliceVisibilityThreshold: 0,
      colors: ['#4CAF50', '#9C27B0', '#FF5722', '#2196F3', '#FF9800', '#607D8B', '#E91E63', '#00BCD4']
    };

    const chartElement = document.getElementById('taskTypeChart');
    if (chartElement) {
      const chart = new google.visualization.PieChart(chartElement);
      chart.draw(data, options);
    }
  }

  /** Draw status overview column chart */
  drawStatusChart(): void {
    if (!google?.visualization || !this.statusData?.length) return;

    const chartData: any[] = [['Status', 'Count', { role: 'annotation' }]];
    this.statusData.forEach(item => {
      chartData.push([item.status, item.count, item.count.toString()]);
    });

    if (chartData.length <= 1) return;

    const data = google.visualization.arrayToDataTable(chartData);
    const isMaximized = this.maximizedWidget === 'status-overview';
    const dynamicColors = this.statusData.map((_, index) => this.getStatusColor('', index));

    const options = {
      bar: { groupWidth: isMaximized ? '40%' : '70%' },
      legend: { position: 'none' },
      colors: dynamicColors,
      chartArea: { width: '85%', height: '75%' },
      annotations: {
        alwaysOutside: true,
        textStyle: { fontSize: 12, color: '#333', bold: true }
      }
    };

    const chartElement = document.getElementById('statusChart');
    if (chartElement) {
      const chart = new google.visualization.ColumnChart(chartElement);
      chart.draw(data, options);
    }
  }

  /** Draw task detail breakdown stacked bar chart */
  drawTaskDetailChart(): void {
    if (!google?.visualization || !this.taskDetailData?.length) return;

    // Get all unique status names dynamically
    const allStatuses = new Set<string>();
    this.taskDetailData.forEach(task => {
      task.statusCounts?.forEach(status => allStatuses.add(status.statusName));
    });
    const statusArray = Array.from(allStatuses);

    if (statusArray.length === 0) return;

    // Build chart data with dynamic status columns
    const chartData: any[] = [['Task', ...statusArray]];
    this.taskDetailData.forEach(item => {
      const row: any[] = [item.taskName];
      statusArray.forEach(status => {
        const statusCount = item.statusCounts?.find(s => s.statusName === status)?.count || 0;
        row.push(statusCount);
      });
      chartData.push(row);
    });

    if (chartData.length <= 1) return;

    const data = google.visualization.arrayToDataTable(chartData);
    const isMaximized = this.maximizedWidget === 'task-detail';

    const options = {
      isStacked: true,
      bar: { groupWidth: isMaximized ? '50%' : '65%' },
      legend: {
        position: 'top',
        maxLines: 2,
        textStyle: { fontSize: 11, color: '#333' },
        alignment: 'center'
      },
      colors: ['#667eea', '#9c27b0', '#10b981', '#ef4444', '#f59e0b', '#06b6d4'],
      chartArea: {
        width: '75%',
        height: '65%',
        left: '20%',
        top: '15%',
        backgroundColor: '#fafafa'
      },
      hAxis: {
        title: 'Count',
        titleTextStyle: { color: '#374151', fontSize: 12, bold: true },
        textStyle: { color: '#6b7280', fontSize: 11 },
        gridlines: { color: '#e5e7eb', count: 5 },
        minorGridlines: { color: 'transparent' }
      },
      vAxis: {
        title: 'Tasks',
        titleTextStyle: { color: '#374151', fontSize: 12, bold: true },
        textStyle: { color: '#374151', fontSize: 11 },
        gridlines: { color: 'transparent' }
      },
      backgroundColor: 'white'
    };

    const chartElement = document.getElementById('taskDetailChart');
    if (chartElement) {
      const chart = new google.visualization.BarChart(chartElement);
      chart.draw(data, options);
    }
  }

  // ===========================================
  // UTILITY METHODS
  // ===========================================

  /** Get formatted dates for API calls */
  private getFormattedDates(): { formattedStartDate: string; formattedEndDate: string } {
    if (this.selectedDuration === 'all') {
      return { formattedStartDate: '', formattedEndDate: '' };
    }

    const formattedStartDate = this.filter.startDate ? ((moment as any).default || moment)(this.filter.startDate).format('YYYY-MM-DD') : '';
    const formattedEndDate = this.filter.endDate ? ((moment as any).default || moment)(this.filter.endDate).format('YYYY-MM-DD') : '';

    return { formattedStartDate, formattedEndDate };
  }

  /** Calculate start and end dates based on duration selection */
  private getStartEndDate(duration: string): { startDate: Date; endDate: Date } {
    const today = ((moment as any).default || moment)();
    let startDate: Date;
    let endDate: Date = today.toDate();

    switch (duration) {
      case 'currentWeek':
        startDate = today.clone().startOf('week').toDate();
        endDate = today.clone().endOf('week').toDate();
        break;
      case 'previousWeek':
        const previousWeek = today.clone().subtract(1, 'week');
        startDate = previousWeek.clone().startOf('week').toDate();
        endDate = previousWeek.clone().endOf('week').toDate();
        break;
      case 'currentMonth':
        startDate = today.clone().startOf('month').toDate();
        endDate = today.clone().endOf('month').toDate();
        break;
      case 'previousMonth':
        const previousMonth = today.clone().subtract(1, 'month');
        startDate = previousMonth.clone().startOf('month').toDate();
        endDate = previousMonth.clone().endOf('month').toDate();
        break;
      case 'currentYear':
        startDate = today.clone().startOf('year').toDate();
        endDate = today.clone().endOf('year').toDate();
        break;
      case 'previousYear':
        const previousYear = today.clone().subtract(1, 'year');
        startDate = previousYear.clone().startOf('year').toDate();
        endDate = previousYear.clone().endOf('year').toDate();
        break;
      case 'all':
      default:
        startDate = ((moment as any).default || moment)().subtract(1, 'year').toDate();
        endDate = today.toDate();
        break;
    }

    return { startDate, endDate };
  }

  /** Setup custom date picker mode */
  private setupCustomDatePicker(): void {
    this.isCustomDatePicker = true;
    this.selectedStartDate = null;
    this.selectedEndDate = null;
    this.filter.startDate = null;
    this.filter.endDate = null;
    this.dashboardForm.get('startDate')?.setValidators([Validators.required]);
    this.dashboardForm.get('endDate')?.setValidators([Validators.required]);
  }

  /** Setup predefined date range */
  private setupPredefinedDateRange(duration: string): void {
    this.dashboardForm.get('startDate')?.clearValidators();
    this.dashboardForm.get('endDate')?.clearValidators();
    const dates = this.getStartEndDate(duration);
    this.selectedStartDate = dates.startDate;
    this.selectedEndDate = dates.endDate;
    this.filter.startDate = this.selectedStartDate;
    this.filter.endDate = this.selectedEndDate;
  }

  /** Set default branch when no branches are available */
  private setDefaultBranch(): void {
    this.servicesData = [];
    this.selectedService = [];
    this.selectedItemName = [];
    this.isAllSelectService = false;
  }

  /** Handle branch loading errors */
  private handleBranchLoadError(error: any): void {
    console.error('Error fetching branch list:', error);
    // this.setDefaultBranch();
  }

  /** Handle dashboard data loading errors */
  private handleDataLoadError(error: any): void {
    console.error('Error loading dashboard data:', error);
    this.loading = false;
  }

  // ===========================================
  // REFRESH METHODS
  // ===========================================

  /** Refresh total tasks widget */
  private async refreshTotalTasks(): Promise<void> {
    try {
      const branchParam = this.isAllSelectService ? 'all' : this.selectedService;
      const { formattedStartDate, formattedEndDate } = this.getFormattedDates();
      this.totalTasksData = await this.dashboardService.getTotalTasks(formattedStartDate, formattedEndDate, branchParam);
    } catch (error) {
      console.error('Error refreshing total tasks:', error);
    }
  }

  /** Refresh task breakdown widget */
  private async refreshTaskBreakdown(): Promise<void> {
    try {
      const branchParam = this.isAllSelectService ? 'all' : this.selectedService;
      const { formattedStartDate, formattedEndDate } = this.getFormattedDates();
      this.taskTypeData = await this.dashboardService.getTaskTypeBreakdown(formattedStartDate, formattedEndDate, branchParam);
      this.taskTypeChartData = this.transformTaskTypeDataForChart(this.taskTypeData);
      setTimeout(() => this.drawTaskTypeChart(), 100);
    } catch (error) {
      console.error('Error refreshing task breakdown:', error);
    }
  }

  /** Refresh status overview widget */
  private async refreshStatusOverview(): Promise<void> {
    try {
      const branchParam = this.isAllSelectService ? 'all' : this.selectedService;
      const { formattedStartDate, formattedEndDate } = this.getFormattedDates();
      this.statusData = await this.dashboardService.getStatusOverview(formattedStartDate, formattedEndDate, branchParam) || [];
      this.statusChartData = this.transformStatusDataForChart(this.statusData);
      setTimeout(() => this.drawStatusChart(), 100);
    } catch (error) {
      console.error('Error refreshing status overview:', error);
      this.statusData = [];
      this.statusChartData = [];
    }
  }

  /** Refresh schedule due widget */
  private async refreshScheduleDue(): Promise<void> {
    try {
      const branchParam = this.isAllSelectService ? 'all' : this.selectedService;
      const { formattedStartDate, formattedEndDate } = this.getFormattedDates();
      this.scheduleDueData = await this.dashboardService.getScheduleDue(formattedStartDate, formattedEndDate, branchParam);
      this.scheduleDueData.forEach((obj) => {
        let item = this.itemList.find((x) => x.id === obj.equipmentId);
        obj.equipmentName = item?.name;
      });
    } catch (error) {
      console.error('Error refreshing schedule due:', error);
    }
  }

  /** Refresh task detail widget */
  private async refreshTaskDetail(): Promise<void> {
    try {
      const branchParam = this.isAllSelectService ? 'all' : this.selectedService;
      const { formattedStartDate, formattedEndDate } = this.getFormattedDates();
      this.taskDetailData = await this.dashboardService.getTaskDetailBreakdown(formattedStartDate, formattedEndDate, branchParam);
      this.taskDetailChartData = this.transformTaskDetailDataForChart(this.taskDetailData);
      setTimeout(() => this.drawTaskDetailChart(), 100);
    } catch (error) {
      console.error('Error refreshing task detail:', error);
    }
  }

  // ===========================================
  // HELPER METHODS
  // ===========================================

  /** Get chart color by index */
  getChartColor(index: number): string {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#43e97b'];
    return colors[index % colors.length];
  }

  /** Get status-specific color dynamically */
  getStatusColor(status: string, index: number): string {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#43e97b', '#f59e0b', '#10b981', '#ef4444', '#6b7280'];
    return colors[index % colors.length];
  }

  /** Get status-specific icon */
  getStatusIcon(status: string): string {
    const iconMap: Record<string, string> = {
      'Pending': 'schedule',
      'In Progress': 'play_circle',
      'Completed': 'check_circle',
      'Overdue': 'warning'
    };
    return iconMap[status] || 'info';
  }

  /** Get percentage of task type relative to total */
  getPercentage(count: number): number {
    const total = this.getTotalTasks();
    return total > 0 ? Math.round((count / total) * 100) : 0;
  }

  /** Get total tasks count */
  getTotalTasks(): number {
    return this.taskTypeData?.reduce((sum, item) => sum + item.count, 0) || 0;
  }

  /** Get status percentage relative to total */
  getStatusPercentage(count: number): number {
    const total = this.statusData?.reduce((sum, item) => sum + item.count, 0) || 0;
    return total > 0 ? Math.round((count / total) * 100) : 0;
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

  /** Format date as dd/MM/yyyy */
  formatDate(date: Date | null): string {
    if (!date) return '';
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return '';
      const day = d.getDate().toString().padStart(2, '0');
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return '';
    }
  }

  /** Transform task type data for ngx-charts */
  private transformTaskTypeDataForChart(data: TaskTypeBreakdown[]): any[] {
    return data?.map(item => ({
      name: item.type,
      value: item.count
    })) || [];
  }

  /** Transform status data for ngx-charts */
  private transformStatusDataForChart(data: StatusOverview[]): any[] {
    return data?.map(item => ({
      name: item.status,
      value: item.count
    })) || [];
  }

  /** Transform task detail data for ngx-charts */
  private transformTaskDetailDataForChart(data: TaskDetailBreakdown[]): any[] {
    return data?.map(item => {
      const series = item.statusCounts?.map(status => ({
        name: status.statusName,
        value: status.count
      })) || [];
      return {
        name: item.taskName,
        series: series
      };
    }) || [];
  }
}