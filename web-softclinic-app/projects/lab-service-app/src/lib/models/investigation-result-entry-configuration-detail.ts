import { EntityModel } from "pck-general-components";
import { ResultEntryCodedElement } from './result-entry-coded-element';
import { ResultEntryParameterConfiguration } from './result-entry-parameter-configuration';
import { ResultEntrySubParameterConfiguration } from './result-entry-sub-parameter-configuration';
import { ResultEntryReferenceRange } from './result-entry-reference-range';
import { ResultEntryResultText } from './result-entry-result-text';

export class InvestigationResultEntryConfigurationDetail {
    srNo: number;
    id: string;
    investigationCode: string;
    entryType: string = 'DIRECTENTRY';
    resultType: string = '';
    uom: string;
    referenceRangeAvaiable: boolean = false;
    genderSpecificRange: boolean = false;
    ageSpecificRange: boolean = false;
    iseditmode: boolean = false;
    // printReferenceRange: string;
    resultEntryReferenceRange: ResultEntryReferenceRange[] = [];
    resultEntryCodedElement: ResultEntryCodedElement[] = [];
    resultEntryTemplate: ResultEntryTemplate[] = [];
    resultEntryResultText: ResultEntryResultText = new ResultEntryResultText();
    resultEntryParameter: ResultEntryParameterConfiguration[] = [];
    resultEntrySubParameter: ResultEntrySubParameterConfiguration[] = [];
    sequence: number;
    freeText: string;
    method: string;
}
export class ResultEntryTemplate {
    id: string;
    resultEntryConfigurationDetailCode: string;
    templateId: string;
    templateName: string;
    isDefault: boolean = false;
    directEdit: number;
    iseditmode: boolean;
}