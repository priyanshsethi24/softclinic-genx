import { EntityModel } from "pck-general-components";

export class MachineSettingModel extends EntityModel {
    machineType: string;
    resultType: string
    protocolType: string;
    comport: string;
    baudRate: number;
    parity: string;
    stopBits: string;
    dataBits: number;
    dataBitsbind: string;
    baudRatebind: string;
    connectionType: string;
    connectionAs: string;
    serverPortNo: string;
    serverIpaddress: string;
}
