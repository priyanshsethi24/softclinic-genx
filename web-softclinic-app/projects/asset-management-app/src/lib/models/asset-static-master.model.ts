export interface AssetStaticMaster {
  id?: string;
  masterGroupId: string;
  value: string;
  code: number | string;
  addvalue2?: string;
  addvalue3?: string;
  addvalue4?: string;
  addvalue5?: string;
  activestatus: boolean;
  orderBy?: number;
  status?: string;
}

export interface AssetStaticMasterGroup {
  id: string;
  groupName: string;
  manageByUser: boolean;
  lastUpdatedIp: string;
  staticGeneralMaster: AssetStaticMaster[];
}
