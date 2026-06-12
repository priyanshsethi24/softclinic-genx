import { EntityModel } from 'pck-general-components';
import { ListOfValuesModel } from './list-of-values-model';
import { ReferenceRangeModel } from './reference-range-model';

export class VitalMasterModel extends EntityModel {
    displayText: string = "";
    parameterType: string = "";
    applicableGender: string = "BOTH";
    parameterReference: string = "SINGLE";
    minimumValue: number = 0;
    maximumValue: number = 0;
    noOfDecimals: number = 0;
    unitofMeasurement: string = "";
    /** Resolved unit display name (e.g. cm) for UI (computed on frontend) */
    unit: string = "";
    active: boolean = true;
    attachScore: boolean = false;
    defaultValue: number = 0;
    applicableforCharting: boolean = true;
    genderWise: boolean = true;
    ageWise: boolean = true;
    applicableForMedicalAdministration: boolean = false;
    referencerangedetails: ReferenceRangeModel[];
    referencerangelists: ListOfValuesModel[];
}
