export class PreventiveMaintenanceModel {
   id: string;
   status: string = 'ACTIVE';
   code: string = 'Auto Generated';
   equipmentId: string;
   modelId: string;
   manufacturerId: string;
   branchId: string;
   companyId: string;
   divisionId: string;
   departmentId: string;
   maintenanceTaskId: string;
   maintenanceTaskName: string; // Only For UI
   freqTypeId: string;
   freqTypeName: string; // Only For UI
   freqValue: number;
   grace: number;
   dueDate: any;
   dueOdometer: any;
   maintenanceStatus: string;
   maintenanceStatusName: string; // Only For UI
   selectAll: boolean = false;
   registrationNo: string;
   model: string;
   vehicleType: string;
   completedDateTime: any;
   completedBy: string;
   facilityId?: string;
   manufactureId?: string;
   assetId?: string;
}