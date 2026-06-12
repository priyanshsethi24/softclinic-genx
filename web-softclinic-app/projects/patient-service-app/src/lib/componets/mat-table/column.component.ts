export interface ColumnComponent {
    columnTitle: string;
    dataValue: string;
    orderBy: string;
    isDefaultColumn: boolean;
    visible: boolean;
    isDetailColumn: boolean;
    detailColumnClass: string;
    columnWidth: string;
    textAlign: string;
    columnIndex?: number;
}
