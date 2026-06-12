import { EntityModel } from "pck-general-components";

export class DoctorwiseTarrifModel extends EntityModel {
    serviceId: string;
    doctorId: string;
    doctorName: string;
    baseCurrencyId: string;
    baseCurrencyName: string;
    tariffAmount: number = 0;
}