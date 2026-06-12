import { DerivedResultList } from './derived-result-list';

export class DerivedResultsModel {
    id: string;
    investigationCode: string;
    isResultDerivedWithFormula: boolean = false;
    derivedResultList: DerivedResultList[] = [];
}
