import { EntityModel } from 'pck-general-components';

export class GenericSmsModel {
    name: string;
    description: string;
    url: string;
    httpMethod: string;
    processData: ProcessModel[];
}
export class ProcessModel {
    name: string;
    value: string;
}
