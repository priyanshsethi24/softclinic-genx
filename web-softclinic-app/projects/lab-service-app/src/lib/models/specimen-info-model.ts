import { EntityModel } from "pck-general-components";
import { SpecimenSubSampleModel } from './specimen-sub-sample-model';

export class SpecimenInfoModel {
    srNo: number;
    id: string;
    investigationCode: string;
    sampleType: string;
    sampleTypeName: string;
    containerType: string;
    containerTypeName: string;
    volumeRequired: number;
    volumeUom: string;
    volumeUomName: string;
    minimumVolume: number;
    minimumVolumeUom: string;
    minimumVolumeUomName: string;
    subSamples: boolean = true;
    freeTextSampleType: string;
    iseditmode: boolean = false;
    facilityId: string;
    investigationSubSpecimenSamples: SpecimenSubSampleModel[];
}
