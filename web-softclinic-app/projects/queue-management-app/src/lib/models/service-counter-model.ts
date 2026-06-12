export interface ServiceCounterModel {
    id: string;
    counterNumber: string;
    counterName: string;
    location: string;
    departmentId: string;
    departmentName: string;
    assignedDoctorId: string;
    assignedStaffId: string;
    counterStatus: string;
    capabilities: string;
    isActive: boolean;
}

export class CreateServiceCounterRequest {
    counterNumber: string = '';
    counterName: string = '';
    location: string = '';
    departmentId: string = '';
    departmentName: string = '';
    capabilities: string = '';
}

export interface AssignCounterRequest {
    counterId: string;
    doctorId: string;
    staffId: string;
}
