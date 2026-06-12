
export class Widgets {
    column: Widget[];
}

export enum WidgetTypes {
    Sales,
    Calendar,
    Appointment,
    PatientRegistration,
    FormsName,
    CardFourSquare,
    line,
    Pie,
    Column,
    Mixed,
    PolarArea,
    TaskList,
    TimeLine,
    ChatBox,
}

export class Widget {
    private _widgetname: string;
    private _id: number;
    private _title: string;
    private _data: JSON;
    private _style: JSON;
    private _currency: string;
    private _widgetType: number;
    private _widgetChild: Widget[];

    /* widgetname */
    public set widgetname(value: string) {
        this._widgetname = value;
    }
    public get widgetname(): string {
        return this._widgetname;
    }

    /* id */
    public set id(value: number) {
        this._id = value;
    }
    public get id(): number {
        return this._id;
    }

    /* title */
    public set title(value: string) {
        this._title = value;
    }
    public get title(): string {
        return this._title;
    }

    /* widgetType */
    public set widgetType(value: number) {
        this._widgetType = value;
    }
    public get widgetType(): number {
        return this._widgetType;
    }

    /* widgetChild */
    public set widgetChild(value: Widget[]) {
        this._widgetChild = value;
    }
    public get widgetChild(): Widget[] {
        return this._widgetChild;
    }

    /* style */
    public set style(value: JSON) {
        this._style = value;
    }
    public get style(): JSON {
        return this._style;
    }

    /* data */
    public set data(value: JSON) {
        this._data = value;
    }
    public get data(): JSON {
        return this._data;
    }

    static createInstance() {
        let widget = new Widget();
        return widget;
    }
}

export class Element {
    private _class: string = null;
}
