import { EntityModel } from "pck-general-components";

export class UtilityModel extends EntityModel {
  userId: string;
  userName: string;
  tenantId: string;
  objectId: string;
  createdAt: any;
  tableName: string;
  action: string;
  oldObject: string;
  newObject: string;
  tableId: string;
}
export class HistoryModel {
  oldObj: string = "";
  newObj: string = "";
  isChange: string;
  tableName: string;
  userName: string;
  name: string;
}
export class AuditModel {
  key: any;
  oldValue: any;
  newValue: any;
}
