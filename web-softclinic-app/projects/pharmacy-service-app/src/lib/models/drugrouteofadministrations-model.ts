import { DrugModel } from './drug-model';
import { RouteofAdministrationModel } from './routeofadministration-model';

export class DrugRouteofAdministrationModel {
    id: string;
    drugCode: string;
    routeOfAdministrationCode: string;
    drug: DrugModel;
    routeofadministration: RouteofAdministrationModel;
}