import { EntityModel } from "pck-general-components";

export class NamespacesModel extends EntityModel {
    code: string;
    namespace: string;
    version: string;
    namespaceTypeId: string = "";
    namespaceName: string;
    level: number = 0;
    facilityId: string;
}
