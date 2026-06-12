import { EntityModel } from 'pck-general-components';
import { ResponseAnswerModel } from './answer-response-model';

export class AnswerResponseGridModel extends EntityModel {
    id: string;
    responseAnswer: string;
    uom: string;
    havingChildResponse: boolean;
    answerResponseId: string;
}
