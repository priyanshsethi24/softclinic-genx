import { EntityModel } from "pck-general-components";

export class InvestigationResultTypeModel extends EntityModel {
    investigationResultType: string = "";
    cannedFile: boolean;
    uploadTemplate: boolean;
    createTemplate: boolean;
    filePath: string;
    resultValue: string;
    template: string;
    fileName: any;
    base64FileString: any
}
