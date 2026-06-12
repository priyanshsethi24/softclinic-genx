import { EntityModel } from "pck-general-components";
import { ResultEntryCodedElement } from './result-entry-coded-element';
import { ResultEntryResultText } from './result-entry-result-text';
import { ResultEntryReferenceRange } from './result-entry-reference-range';
export class ResultEntrySubParameterConfiguration {
    srNo: number;
    id: string;
    resultEntryConfigurationDetailCode: string;
    seqNo: number;
    resultType: string;
    parameterName: string;
    parameterDisplayName: string;
    subParameterName: string;
    subParameterDisplayName: string;
    resultEntryReferenceRange: ResultEntryReferenceRange[] = [];
    resultEntryCodedElement: ResultEntryCodedElement[] = [];
    resultEntryResultText: ResultEntryResultText = new ResultEntryResultText();
}
