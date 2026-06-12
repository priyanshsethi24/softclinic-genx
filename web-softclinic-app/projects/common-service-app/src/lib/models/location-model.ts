import { EntityModel } from "pck-general-components";

export class LocationModel extends EntityModel {
  //code: string;
  locationTypeId: string = "";
  parentId: string = "";
  locationtype: string;
  parentName: string;
  mainStore: boolean;
  inventoryStorageUnitAttched: boolean;
  facilityId: string;
}
