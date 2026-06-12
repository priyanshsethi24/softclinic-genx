import { EntityModel } from 'pck-general-components';
import { SentenceToAppearModel } from './sentencetoappear-model';

export class SentencebuilderModel extends EntityModel {
    templateTitle: string = "";
    sectionOrBlock: string = "";
    bodySystem: string = "";
    question: string = "";
    textBeforeAnswer: string = "";
    textAfterAnswer: string = "";
    sequenceNo: number;
    answer: any;
    tenantId: any;
    sentenceToAppears: SentenceToAppearModel[];
    notesQuestionnaire: NotesQuestionnaireModel[];
}

export class NotesQuestionnaireModel extends EntityModel {
    applicableGender: string;
    responseType: string;
    showAnswers: boolean;
    showNotes: boolean;
    showOmitAction: boolean;
    responseListValues: string;
    responses: string;
    uom: string;
    childResponse: boolean;
    havingChild: boolean;
    answerResponseDetails: ResponseAnswerModel[];
}
export class ResponseAnswerModel extends EntityModel {
    id: string;
    questionDefinitionID: string;
    sno: number;
    response: string;
    uom: string;
    childResponse: boolean;
    havingChildResponse: boolean;
    iseditmode: boolean;
    childResponseDetail: ChildResponseModel[];
}
export class ChildResponseModel extends EntityModel {
    id: string;
    sno: number;
    responseAnswer: string;
    uom: string;
    iseditmode: boolean;
}
