import { EntityModel } from 'pck-general-components';
import { ResponseAnswerModel } from './answer-response-model';

export class NotesQuestionnaireModel extends EntityModel {
    applicableGender: string;
    responseType: string;
    showAnswers: boolean = false;
    showNotes: boolean = false;
    showOmitAction: boolean = false;
    supressInPrint: boolean = false;
    responseListValues: string;
    responses: string;
    uom: string;
    childResponse: boolean;
    havingChild: boolean;
    drawingPadHeight: Number;
    drawingPadWidth: Number;
    answerResponseDetails: ResponseAnswerModel[];
    title: string;
    subListValueType: string;
    subListValue: string;
    colNo: number;
    rowNo: number;
    colHeader: string[];
    rowHeader: string[];
}

export class SubListTypeModel {
    id: string;
    displayName: string;
}
