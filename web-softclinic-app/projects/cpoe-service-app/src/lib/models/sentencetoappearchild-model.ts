import { EntityModel } from 'pck-general-components';

export class SentenceToAppearChildModel extends EntityModel {
    answerOrResponse: string = "";
    beforeResponse: string = "";
    afterResponse: string = "";
    sentence: string = "";
    srno: number;
}