import { EntityModel } from "pck-general-components";

export class Dashboard extends EntityModel {
  ReturnResult: number = 0;
  Widget: WidgetModel[];
}

export class WidgetModel {
  widgetname: string;
  id: number = 0;
  title: string;
  data: any;
  style: any;
  widgetType: number = 0;
  widgetChild: WidgetModel[];

  static createInstance() {
    let widgetModel = new WidgetModel();
    return widgetModel;
  }
}
