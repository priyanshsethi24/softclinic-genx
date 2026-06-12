export class ColumnModel {
  ColumnTitle: string;
  DataValue: string;
  OrderBy: string;
  IsDefaultColumn: boolean;
  Visible: boolean;
  cssClass: string;

  static create(
    columnTitle: string,
    dataValue: string,
    orderBy: string = '',
    isDefaultColumn: boolean = false,
    visible: boolean = true,
    cssclass: string = ""
  ): ColumnModel {
    let model = new ColumnModel();
    model.ColumnTitle = columnTitle;
    model.DataValue = dataValue;
    model.OrderBy = orderBy;
    model.IsDefaultColumn = isDefaultColumn;
    model.Visible = visible;
    model.cssClass = cssclass;
    return model;
  }
}
