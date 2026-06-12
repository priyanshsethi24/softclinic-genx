import { EntityModel } from "pck-general-components";

export class ServiceMandatoryQuestionModel extends EntityModel {
    serviceId: string;
    serviceName: string;
    questionId: string;
    question: string;
}
