import { EntityModel } from "pck-general-components";
import { ResultEntryCodedElement } from './result-entry-coded-element';
import { ResultEntryResultText } from './result-entry-result-text';
import { ResultEntryReferenceRange } from './result-entry-reference-range';
import { ResultEntryTemplate } from './investigation-result-entry-configuration-detail';

export class ResultEntryParameterConfiguration {
    srNo: number;
    id: string;
    resultEntryConfigurationDetailCode: string;
    seqNo: number;
    resultType: string;
    hasSubParameter: boolean = false;
    parameterName: string;
    parameterDisplayName: string;
    print: boolean = true;
    printDisplay: string = 'Yes'; // Only for UI
    resultEntryReferenceRange: ResultEntryReferenceRange[] = [];
    resultEntryCodedElement: ResultEntryCodedElement[] = [];
    resultEntryResultText: ResultEntryResultText = new ResultEntryResultText();
    resultEntryTemplate: ResultEntryTemplate[] = [];
}
