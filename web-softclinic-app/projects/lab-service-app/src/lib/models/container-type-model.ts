import { EntityModel } from "pck-general-components";

export class ContainerTypeModel extends EntityModel {
    size: number;
    sizeUom: string;
    materialTissue: boolean;
    additiveFixative: string;
    additiveFixativeType: string;
    yield: number = 0;
    yieldUom: string;
    facilityId: string;
}
