import { EntityModel } from 'pck-general-components';

export class QuestiontemplateModel extends EntityModel {
    //status:boolean;
    isDate: boolean;
    isSign: boolean;
    headerDetail: string;
    footerDetail: string;
    reportHeaderDetail: string;
    reportFooterDetail: string;
    facilityId: string;
    questiontemplatedetail: QuestionTemplateDetailModel[];
    tempArray: tempquestionData[];
}
export class QuestionTemplateDetailModel {
    id: string;
    templateId: string;
    questionId: string;
    orderBy: number;
    defaultValue: string;
    facilityId: string;

}
export class tempquestionData {
    tempId: string;
    tempQuestion: String;
    tempQuestioId: String;
    tempAnswerTtype: String;
    tempOrderBy: number;
    tempPickListArray: string[];
    tempPickList: string;
    defaultValue: string;
}