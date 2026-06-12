export class TableActionColumn {
  title: string;
  icon: string;
  click?: (row: any) => void = null;
  checkActionEnabled = false;
  enabled: (row: any) => boolean = null;
}
