export class ModelPreventiveMaintenanceModel {
   id: string;
   status: string = 'ACTIVE';
   code: string = 'Auto Generated';
   assetId: string;
   manufacturerId: string;
   modelId: string;
   manufacturerName: string; // Only for UI
   modelName: string; // Only for UI
   modelPreventiveMaintenanceDetails: ModelPreventiveMaintenanceDetailsModel[] = [];
}

export class ModelPreventiveMaintenanceDetailsModel {
   id: string;
   modelPreventiveMaintenanceId: string;
   freqTypeId: string;
   freqValue: number;
   maintenanceTaskId: string;
   maintenanceTaskName: string; // Only For UI
   grace: number;
   selectAll: boolean = false;
}