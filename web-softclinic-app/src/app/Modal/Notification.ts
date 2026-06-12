import { EntityModel } from "pck-general-components";

export class DoctorNotificationModel extends EntityModel {
    userId: string;
    deviceId: string;
    deviceType: string;
    deviceToken: string;
    emailId: string;
}