import { EntityModel } from 'pck-general-components';

export class MetaDataModel {
    name: string;
    description: string;
}

export class JsonMataData {
    Appointment: Appointmet;
    isShowAppointment: boolean;
    Default: Default;
    Patient: Patient;
    isShowPateint: boolean;
    User: Patient;
    isShowUser: boolean;
    isShowLab: boolean;
    isShowBilling: boolean;
    isConsultation: boolean;
    isAdmission: boolean;
    isDischarge: boolean;
}

export class Default {
    FacilityName: string;
    FacilityPhone: string;
    FacilityAddress: string;
    FacilityCity: string;
    FacilityState: string;
    FacilityCountry: string;
    FacilityShortName: string;
}
export class Appointmet {
    AppointmentDate: string;
    AppointmentTime: string;
    AppointmentFor: string;
    CrNumber: string;
    PatientName: string;
    ReferredBy: string;
    DoctorName: string;
}
export class Patient {
    CrNumber: string;
    PatientName: string;
}

export class Laboratory {
    PatientName: string;
}

export class Billing {
    PatientName: string;
    MotherCrno: string;
    TotalPayableAmount: string;
}

