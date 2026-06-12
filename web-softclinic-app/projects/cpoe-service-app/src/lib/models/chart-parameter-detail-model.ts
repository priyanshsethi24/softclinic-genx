import { EntityModel } from 'pck-general-components';

export class ChartParameterDetailModel extends EntityModel {
    srno: number;
    vitalSignParameterId: string;
    vitalSignParameterName: string;
    vitalSignChartSectionId: string;
    vitalSignChartSectionName: string;
    formulaItem: boolean;
    showPosition: boolean = false;
    positions: string;
    positionsName: string;
    showMeasurementFrom: boolean = false;
    measurementSite: string;
    measurementSiteName: string;
    showSource: boolean = false;
    source: string;
    sourceName: string = "";
    formula: string;
    showRhythm: boolean = false;
    rhythm: string;
    rhythmName: string;
    showVolume: boolean = false;
    volume: string;
    volumeName: string;
    showCharacter: boolean = false;
    character: string;
    characterName: string;
    showOxygenSource: boolean = false;
    oxygenSource: string;
    oxygenSourceName: string;
    showFlowRate: boolean = false;
    oxygenFlowRate: string;
    oxygenFlowRateName: string;
    iseditmode: boolean = false;
    sequenceNumber: number;
}