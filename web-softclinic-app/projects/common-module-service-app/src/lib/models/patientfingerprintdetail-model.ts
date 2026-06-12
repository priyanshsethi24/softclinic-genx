export class PatientfingerprintdetailModel
{
  id: string;
  patientId: string;
  fingerprintImage: string;
  imageList: ImageItem[];
  deletedImageList: ImageItem[];
  flagForAddedOrRemove: boolean;
}

export class ImageItem
{
  imagePath: any;
  imageName: string;
  imgbase64: string;
  displayName: string;
}
