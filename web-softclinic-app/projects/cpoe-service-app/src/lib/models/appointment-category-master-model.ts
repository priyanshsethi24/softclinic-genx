import { EntityModel } from "pck-general-components";
import { UniqueSelectionDispatcher } from "@angular/cdk/collections";
export class AppointmentCategoryMasterModel extends EntityModel {
    isDefault: boolean;
    applicableGender: string = "BOTH";
    extraCharge: boolean;
    serviceGroupId: string = "";
    serviceMasterId: string = "";
    isAgeSpecificInCategory: boolean;
    fromAge: number = 0.00;
    toAge: number = 0.00;
    facilityId: string;
}
