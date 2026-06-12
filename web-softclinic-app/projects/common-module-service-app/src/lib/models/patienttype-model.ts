import { EntityModel } from "pck-general-components";

export class PatienttypeModel extends EntityModel {
  newborn: boolean;
  vip: boolean;
  patInfoMaskReq: boolean;
  patNameAliasReq: boolean;
  facilityId: string;
}
