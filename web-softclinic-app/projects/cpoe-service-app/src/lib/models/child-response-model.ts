import { EntityModel } from 'pck-general-components';
import { ResponseAnswerModel } from './answer-response-model';

export class ChildResponseModel extends EntityModel {
    id: string;
    sno: number;
    responseAnswer: string;
    uom: string;
    iseditmode: boolean;
    isEdit: boolean;
}
