import { EntityModel } from "pck-general-components";

export class hlsevensplitModel extends EntityModel {
    machineTypeId: string;
    samplesplit: string = "";
    sampleNoPosition: number;
    testSplit: string = "";
    testNoPosition: number;
    testNoSplitPosition: number;
    testNameSplit: string = "";
    resultNoPosition: number;
    testNameSplitPosition: number;
    maxResultLength: number;
    interfaceType: string = "";
    splitingText: string = ""
    interfaceFormat: string;
    forma1: string;
    forma2: string;
}

export class HL7ResultSplit {
    samplesplit: string;
    sampleNoPosition: string;
    testSplit: string;
    testNoPosition: string;
    testNoSplitPosition: string;
    testNameSplit: string;
    testNameSplitPosition: string;
    resultNoPosition: string;
    maxResultLength: string;
}




