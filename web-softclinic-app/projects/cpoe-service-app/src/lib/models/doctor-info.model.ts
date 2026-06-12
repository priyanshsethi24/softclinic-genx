export class DoctorInfoModel {

}
export class EmployeeBiometrics {
    id: string;
    employeeId: string;
    biometricsType: string;
    filePath: string;
    flagForAddedOrRemove: boolean;
}

export class ImageItem {
    ImagePath: any;
    ImageName: string;
    Imgbase64: string;
    DisplayName: string;
}

export class FingerPrintList {
    Files: ImageItem[];
    Delete: ImageItem[];
    flagForAddedOrRemove: boolean;
}