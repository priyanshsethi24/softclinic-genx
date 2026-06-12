import { CommonDropdownModel, EntityModel } from "pck-general-components";
import { DerivedResultsModel } from './derived-results-model';
import { InvestigationHierarchyModel } from './investigation-hierarchy-model';
import { InvestigationResultEntryConfigurationDetail } from './investigation-result-entry-configuration-detail';
import { SpecimenInfoModel } from './specimen-info-model';
import { SpecimenSubSampleModel } from './specimen-sub-sample-model';

export class InvestigationModel extends EntityModel {
    srNo: number;
    serviceCode: string;
    shortName: string;
    specialtyCode: string;
    specialtyName: string;
    investigationServiceTypeCode: string;
    serviceTypeName: string;
    pretestRequirementsForPatients: string;
    clinicalSignificance: string;
    phlebotomistInstructions: string;
    technicianiInstructions: string;
    preparationTime: number;
    preparationTimeUom: string;
    maxTimeRequired: number;
    maxTimeRequiredUom: string;
    investigationDescription: string;
    method: string;
    investigationResultsFormulaRequired: boolean;
    deltaCheckRequired: boolean;
    deltaLimitType: string;
    deltaLimitValue: number;
    deltaPeriod: number;
    deltaPeriodUom: string;
    sampleCollectionType: string;
    sectionMasterId: string;
    sectionMasterName: string;
    investigationType: string;
    investigationSpecimenSamples: SpecimenInfoModel[] = [];
    investigationHierarchies: InvestigationHierarchyModel[] = [];
    resultEntryConfigurationDetail: InvestigationResultEntryConfigurationDetail;
    derivedResults: DerivedResultsModel;
    freeTextSampleType: string;
}

export class CustomeCommonDropdownModel extends CommonDropdownModel {
    code: string;
}
