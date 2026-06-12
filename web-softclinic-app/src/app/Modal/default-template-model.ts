import { EntityModel } from "pck-general-components";

export class DefaultTemplateModel extends EntityModel {
  moduleName: string;
  templateName: string;
  templateData: any;
  isDefault: boolean;
}
