/**
 * Maintenance Dashboard Data Models
 * 
 * This file contains all TypeScript interfaces and types used by the maintenance dashboard
 * for type safety and better development experience.
 */

// ===========================================
// FILTER & CONFIGURATION INTERFACES
// ===========================================

/** Dashboard filter configuration for API calls */
export interface DashboardFilter {
  /** Array of branch IDs to filter by */
  branchIds?: string[];
  /** Start date for date range filtering */
  startDate?: Date | null;
  /** End date for date range filtering */
  endDate?: Date | null;
}

/** Widget configuration for dashboard layout */
export interface WidgetConfig {
  /** Unique widget identifier */
  id: string;
  /** Display title for the widget */
  title: string;
  /** Widget type for rendering logic */
  type: 'counter' | 'pie-chart' | 'bar-chart' | 'table' | 'card';
  /** Widget position in grid layout */
  position: { x: number; y: number };
  /** Widget size in grid units */
  size: { width: number; height: number };
  /** Whether widget is currently maximized */
  maximized: boolean;
}

// ===========================================
// DATA INTERFACES
// ===========================================

/** Status count information */
export interface StatusCount {
  /** Unique status identifier */
  statusId: string;
  /** Human-readable status name */
  statusName: string;
  /** Number of items with this status */
  count: number;
}

/** Total tasks summary data */
export interface TotalTasksData {
  /** Total number of maintenance tasks */
  totalTasks: number;
  /** Detailed breakdown by status */
  statusCounts?: StatusCount[];
  /** Number of active/pending tasks (legacy support) */
  active?: number;
  /** Number of completed tasks (legacy support) */
  completed?: number;
  /** Number of overdue tasks (legacy support) */
  overdue?: number;
}

/** Task breakdown by maintenance type */
export interface TaskTypeBreakdown {
  /** Type/category of maintenance task */
  type: string;
  /** Number of tasks of this type */
  count: number;
}

/** Status overview statistics */
export interface StatusOverview {
  /** Status name */
  status: string;
  /** Number of tasks with this status */
  count: number;
}

/** Scheduled maintenance task due information */
export interface ScheduleDueTask {
  taskId: string;
  taskName: string;
  dueDate: Date;
  status?: string;
  statusName?: string;
  equipmentId?: string;
  equipmentName?: string;
}

/** Detailed task breakdown with dynamic status counts */
export interface TaskDetailBreakdown {
  /** Name of the maintenance task */
  taskName: string;
  /** Total count of this task type */
  totalCount: number;
  /** Dynamic status counts array */
  statusCounts: StatusCount[];
}