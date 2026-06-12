import { EntityModel } from 'pck-general-components';
export class BedmasterModel extends EntityModel {
	id: string;
	name: string;
	displayName: string;
	code: string;
	bedLocationHierarcy: string;
	bedClassId: string;
	bedClassName: String;
	bedType: string;
	bedTypeName: string;
	bedStatus: string;
	bedGender: string;
	bedConsultant: string;
	sideBedId: string;
	telephoneNo: string;
	chargeable: boolean = false;
	bedChargeService: string;
	bedChargeServiceName: string;
	compulsoryPosting: boolean;
	chargeType: string = "Class";
	classCharge: boolean;
	hourlyCharge: boolean;
	minHoursforBedchargeCal: string;
	gracePeriod: string;
	bedAllocation: boolean;
	includeInBedStatistics: boolean = true;
	ageLimitAllocation: string;
	dailyConsumableChargePosting: boolean;
	consumableChargeType: string;
	locationId: string;
	facilityId: string;
	bedSpeOrAccDetailsModel: BedSpeOrAccDetailsModel[] = [];
	bedMasterStatusModel: BedstatusModel = new BedstatusModel();
}
export class BedSpeOrAccDetailsModel {
	id: string;
	specificationId: string;
	specificationName: string;
	specificationType: string;
}
export class BedstatusModel {
	id: string;
	bedListId: string;
	bedStatus: string = "Vacant";
}
export class BedSearchModel {
	userid: string;
	patientId: string;
	facilityId: string;
	wardId: string;
	roomId: string;
}
