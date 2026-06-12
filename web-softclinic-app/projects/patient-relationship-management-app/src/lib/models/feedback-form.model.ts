import { EntityModel } from 'pck-general-components';

export class FeedbackFormFieldOptionModel {
  id?: string;
  feedbackFormFieldId?: string;
  optionText: string;
  isDefault: boolean;
  sequenceNo?: number;
  status?: string;

  /** Legacy alias used by internal question builder */
  text?: string;
}

export class FeedbackFormFieldModel {
  id?: string;
  feedbackFormId?: string;
  fieldLabel: string;
  fieldType: string;
  placeholder?: string;
  isRequired: boolean;
  defaultValue?: string;
  sequenceNo?: number;
  helpText?: string;
  status?: string;
  options: FeedbackFormFieldOptionModel[];

  /** Legacy alias used by internal question builder */
  question?: string;
  type?: string;
  required?: boolean;
}

export class FeedbackFormModel extends EntityModel {
  formName: string;
  language: string;
  description?: string;
  formType?: string;
  isActive?: boolean;
  triggerEventId?: string;
  fields: FeedbackFormFieldModel[];
  createdDate?: string;

  /** Legacy alias — prefer `fields` */
  questions?: FeedbackFormFieldModel[];
}

/** @deprecated Use FeedbackFormFieldOptionModel */
export type FeedbackFormOptionModel = FeedbackFormFieldOptionModel;

/** @deprecated Use FeedbackFormFieldModel */
export type FeedbackFormQuestionModel = FeedbackFormFieldModel;
