import { Time } from '@angular/common';

export class CancellationReceiptModel {
    id: string;
    cancellationMasterId: string;
    receiptNumber: string;
    receiptAmount: number;
    receiptDateTime: Date;
    receiptTime: any;
}