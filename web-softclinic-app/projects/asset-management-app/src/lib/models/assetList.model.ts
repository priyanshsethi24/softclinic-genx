import { EntityModel } from "pck-general-components";

export class AssetListModel extends EntityModel {
  assetId?: string;
  assetCode?: string;
  assetName?: string;
}

export class AssetDTO {
  name?: string;
  id: string;
  displayName?: string;
  code: string;
}
