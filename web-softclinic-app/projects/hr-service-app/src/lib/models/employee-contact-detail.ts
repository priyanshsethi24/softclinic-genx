export class EmployeeContactDetailModel {
    id: string;
    employeeId: string;
    contactType: string = "Present";
    residentType: string = "Urban";
    houseNo: string;
    street: string;
    location: string;
    city: string;
    cityName: string;
    state: string;
    stateName: string;
    country: string;
    countryName: string;
    pincode: string;
    landlinePhone: string;
    mobilePhone: string;
    emailAddress: string;
    postOffice: string;
    district: string;
    districtName: string;
    village: string;
    iseditmode: boolean = false;
}