import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from 'pck-general-components';
import { ChartParameterDetailModel } from './chart-parameter-detail-model';

export class VitalSignChartConfigurationModel extends EntityModel {
    specialty: string;
    location: string = "";
    locationName: string = "";
    fromAge: string;
    fromAgeUom: string;
    toAge: string;
    toAgeUom: string;
    facilityId: string;
    vitalsignchartdetails: ChartParameterDetailModel[];
}
export class VitalSignChartConfigurationGroupModel {
    vitalId: string;
    vitalSignChartSectionId: string;
    index: number;
    vitalSignChartSectionName: string;
}