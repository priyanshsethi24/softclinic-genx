import { EntityModel } from "pck-general-components";

// export class NotificationSettingModel extends EntityModel {
//     modulename: string;
//     category: string;
//     subCategory: settingArray[] = [];
// }
// export class settingArray {
//     subCategoryName: string;
//     smsSettings: boolean;
//     emailSettings: boolean;
//     whatsappSettings: boolean;
//     webSettings: boolean;
// }
export class NotificationSettingModel extends EntityModel {
    modulename: string;
    srno: number;
    category: string;
    subCategory: string;
    subCategoryDisplayName: string;
    smsSettings: boolean;
    emailSettings: boolean;
    whatsappSettings: boolean;
    webSettings: boolean;
    notificationFor: string;
    otherSms: string;
    otherEmail: string;
    otherWhatsapp: string;
}