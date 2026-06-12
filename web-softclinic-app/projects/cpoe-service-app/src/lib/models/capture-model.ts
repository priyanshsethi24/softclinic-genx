export class CaptureImages {
    id: string;
    templateId: string;
    patientId: string;
    doctorId: string;
    visitNumberId: string;
    imageurl: Images[];
    visitTypeId: string;
    soapNoteDate: string;
    appointmentId: string;
}
export class Images {
    imagePath: any;
    imageName: string;
    imgbase64: string;
    displayName: string;
}