export class ReportTemplateConfig {
    id: string;
    tenantId: string;
    facilityId: string;
    doctorId?: string;
    reportId: number;
    reportName: string;
    reportIds: string;
    defaultPrint: string;
    pageType: string = "A4";
    headerHeight: string;
    footerHeight: string;
    plainHeader: string;
    plainFooter: string;
    plainLeft: string;
    plainRight: string;
    letterHeader: string;
    letterFooter: string;
    letterLeft: string;
    letterRight: string;
    peperSettingApplicable: boolean = false;
    reportFooterApplicable: boolean = false;
    pepersettingbtn: string;
    reportFooter: string;
    _isEditing = false; // Flag to track if the row is being edited
}