
import { Decimal } from "../typings/angular-l10n-decimal-stub";

export class ServicesListModel {

    Id: string;

    BillAdjustmentId: string;

    RequisitionNumber: string;

    string: Date;

    ItemId: string;

    Quantity: number;

    Price: Decimal;

    Amount: Decimal;

    PackageService: boolean;

    PackageName: string;

    Rendered: boolean;

    Discount: number;

    Cancel: number;

    ReasonForCancellation: string;

    Pay: string;

    PackageCode: string;

    PatientAmount: boolean;

    PatientDiscount: boolean;

    PatientNetAmount: boolean;

    Return: boolean;

    ReturnedQuantity: number;

    OrderingConsultantId: string;

    TransactionDateAndTime: Date;

    ServiceDoctorId: string;

    BatchNumber: string;

    IsChargeable: boolean;

    VariableTariff: boolean;

    BillStatus: string;
}