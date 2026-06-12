import { EntityModel } from 'pck-general-components';
import { ChildResponseModel } from './child-response-model';
import { NotesQuestionnaireModel } from './notes-questionnaire-model';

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
