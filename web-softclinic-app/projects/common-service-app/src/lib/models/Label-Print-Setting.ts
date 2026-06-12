import { Decimal } from "../typings/angular-l10n-decimal-stub";
import { EntityModel } from "pck-general-components";

export class LabelFieldSelectionModel extends EntityModel {

    printerType: string;
    labelSizeHeight: string;
    labelSizeWidth: string;
    pageSize: string = "A4";
    marginTopBottom: string;
    marginLeftRight: string;
    pagemarginTopBottom: string;
    pagemarginLeftRight: string;
    paddingTop: string;
    paddingBottom: string;
    paddingLeft: string;
    paddingRight: string;
    fontSize: string;
    labelsPerSheet: string;
    facilityId: string;
    stickerType: string;
    labelFieldSelections: ChildLabelFieldDetail[];
}

export class ChildLabelFieldDetail extends EntityModel {
    fieldName: string;
    isSelected: boolean;
    labelPrintSettingId: string;
    /** Print order on label; optional */
    sequenceNo?: number | null;
}