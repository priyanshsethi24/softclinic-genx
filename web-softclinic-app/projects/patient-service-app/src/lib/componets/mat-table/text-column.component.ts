import { Component, Input, ElementRef, ChangeDetectionStrategy } from '@angular/core';
import { ColumnComponent } from './column.component';
import { TableComponent } from './table.component';

@Component({
    selector: 'gh-text-column',
    template: '',
    changeDetection: ChangeDetectionStrategy.OnPush
})

export class TextColumnComponent implements ColumnComponent {
    constructor(table: TableComponent, public element: ElementRef) {
        const dataValue = this.getAttributeVal(element, 'bind');
        table.addColumn(this, dataValue);
    }

    @Input('column-title')
    public columnTitle: string;

    @Input('bind')
    public dataValue: string;

    @Input()
    public orderBy: string = '';

    @Input()
    public isDefaultColumn: boolean = false;

    @Input()
    public detailColumnClass: string;

    @Input()
    public visible: boolean = true;

    @Input()
    public isDetailColumn: boolean = false;

    @Input()
    public filterUrl: string = '';

    @Input()
    public serviceName: string = '';

    @Input()
    public controllerRoute: string = '';

    @Input()
    public filterFieldName: string = '';

    @Input()
    public filterShowUniqueValue = false;

    @Input()
    public filterAutoStartAfter: number;

    @Input()
    public filterExtraCondition: string = '';

    @Input()
    public columnWidth: string = '215px';

    @Input()
    public textAlign: string = 'left';

    @Input()
    public tenantWiseFilter: boolean = false;

    private getAttributeVal(element: ElementRef, name: string) {
        const elm = element.nativeElement.attributes[name];
        if (elm && elm.value) return elm.value;
        else return null;
    }
}
