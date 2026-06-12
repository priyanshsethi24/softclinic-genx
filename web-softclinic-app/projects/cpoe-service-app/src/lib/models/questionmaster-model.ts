import { EntityModel } from 'pck-general-components';

export class QuestionmasterModel extends EntityModel {
    code: string;
    status: string;
    name: string;
    question: string;
    checked: boolean;
    answerType: string = "";
    pickList: string;
    facilityId: string;
    //  specialityid:string;

}