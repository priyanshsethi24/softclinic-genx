export class PackageDetailsModel {
    id: string;
    appointmentId: string;
    appointmentType: number;
    isSelected: boolean;
    packageTypeId: string = "00000000-0000-0000-0000-000000000000";
    packageCode: string;
    packageName: string;
    orderDate: Date;
}
