import { EntityModel } from "pck-general-components";

export class PriceListModel extends EntityModel {
  itemId: string;
  itemType: string;
  rate: string;
  vendorCommission: string;
  applicableFrom: Date;
  applicableUpto: Date;
  facilityId: string;
}
