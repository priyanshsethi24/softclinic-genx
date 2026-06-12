import { EntityModel } from 'pck-general-components';

export class ThermalPrinterModel extends EntityModel {
    facilityId: string;
    pagesize: string;
    fontsize: string;
    ThermalPrint: boolean;
    margin: string;
}
