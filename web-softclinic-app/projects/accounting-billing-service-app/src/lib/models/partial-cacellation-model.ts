import { ca } from 'date-fns/locale';
import { InvoiceServiceDetail } from './invoice-service-detail';
import { CancellationModel } from './cancellation-model';

export class PartialCancellationModel extends CancellationModel {
    invoiceServiceDetail: InvoiceServiceDetail[] = [];
}