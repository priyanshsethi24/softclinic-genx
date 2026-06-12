import { EntityModel } from 'pck-general-components';
import { SentenceToAppearChildModel } from './sentencetoappearchild-model';

export class SentenceToAppearModel extends EntityModel {
    answerOrResponse: string;
    beforeResponse: string;
    afterResponse: string;
    sentence: string;
    hasChildResponse: boolean;
    srno: number;
    childResponse: boolean;
    facilityId: string;
    sentenceToAppearChildren: SentenceToAppearChildModel[];
}