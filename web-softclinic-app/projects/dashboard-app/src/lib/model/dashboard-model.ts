import { EntityModel } from 'pck-general-components';

export class DashboardModel extends EntityModel {
    ReturnResult: number;
    Widget: WidgetModel[];
}

export class WidgetModel {
    widgetname: string;
    id: number = 0;
    title: string;
    data: any;
    style: any;
    currency: string = '';
    widgetType: number = 0;
    widgetChild: WidgetModel[];

    static createInstance() {
        let widgetModel = new WidgetModel();
        return widgetModel;
    }
}
