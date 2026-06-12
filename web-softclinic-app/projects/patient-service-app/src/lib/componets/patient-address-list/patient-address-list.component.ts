import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import {
  TableComponent,
  CommonMethod,
  Filter,
  CommonDropdownModel,
  GeneralContactDetailComponent,
} from "pck-general-components";
import { SharedService } from "../../services/shared.service";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import { PatientAddressModel } from "../../models/patient-address-model";
import { Router } from "@angular/router";
import { PatientAddressService } from "../../services/patient-address.service";
import { Guid } from "guid-typescript";

@Component({
  selector: "psa-patient-address-list",
  templateUrl: "./patient-address-list.component.html",
  styleUrls: ["./patient-address-list.component.css"],
})
export class PatientAddressListComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContentAddress", { static: true })
  modalContentAddress: TemplateRef<any>;
  //@ViewChild('PatientContactDetailComponent', { static: false }) PatientContactDetailComponent: GeneralContactDetailComponent;
  @Input() tableListName: string = "Patient-Address-list";
  @Input() item: any;
  @Output() CallBackOnSuccess = new EventEmitter<any>();
  modalReference: NgbModalRef;
  private isLoading: boolean = false;
  countrylist: CommonDropdownModel[] = [];
  statelist: CommonDropdownModel[] = [];
  districtlist: CommonDropdownModel[] = [];
  citylist: CommonDropdownModel[] = [];
  submitted = false;
  PatientAddressDetail: PatientAddressModel = new PatientAddressModel();
  // formGroup = new FormGroup({
  //   PatientAddressDetailForm: new FormGroup({
  //     encryptedAddressOne: new FormControl(""),
  //     encryptedAddressTwo: new FormControl(""),
  //     encryptedAddressThree: new FormControl(""),
  //     cityId: new FormControl(""),
  //     encryptedCityCode: new FormControl(""),
  //     district: new FormControl(""),
  //     DistrictName: new FormControl(""),
  //     stateId: new FormControl(""),
  //     stateCode: new FormControl(""),
  //     countryId: new FormControl(""),
  //     countryCode: new FormControl(""),
  //     Pincode: new FormControl(""),
  //     contactOne: new FormControl(""),
  //     contactTwo: new FormControl(""),
  //     mobileNo: new FormControl(""),
  //     emailId: new FormControl(""),
  //     contactPersonFirstName: new FormControl(""),
  //     contactPersonMiddleName: new FormControl(""),
  //     contactPersonLastName: new FormControl(""),
  //     relationshipId: new FormControl(""),
  //     residentType: new FormControl('Urban'), // Default value
  //   })
  // });
  //PatientAddressDetailformGroup: FormGroup;

  constructor(
    private sharedService: SharedService,
    public commonmethod: CommonMethod,
    private router: Router,
    private patientAddressServie: PatientAddressService
  ) {}

  ngOnInit(): void {
    this.prepareDataSource();
    //this.PatientAddressDetailformGroup = this.formGroup.controls['PatientAddressDetailForm'] as FormGroup;
  }

  public prepareDataSource() {
    const Id = this.item.patientId;
    var filter = new Filter();
    filter.page = 1;
    if (this.tableComponent.totalCount != 0)
      filter.perPage = this.tableComponent.totalCount;

    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          if (this.isLoading) {
            return;
          }
          this.isLoading = true;
          this.sharedService
            .getPatientAddresses(filter, "", Id)
            .then((response: any) => {
              let AddressList = response;
              this.BindMasterData().then(() => {
                AddressList.forEach((element) => {
                  const countryName = this.countrylist.find(
                    (x) => x.id === element.countryId
                  );
                  if (countryName) {
                    element.countryName = countryName.displayName;
                  }
                  const stateName = this.statelist.find(
                    (x) => x.id === element.stateId
                  );
                  if (stateName) {
                    element.stateName = stateName.displayName;
                  }
                  const cityName = this.citylist.find(
                    (x) => x.id === element.cityId
                  );
                  if (cityName) {
                    element.cityName = cityName.displayName;
                  }
                });
                resolve(AddressList);
              });
            })
            .catch((reason) => {
              reject(reason);
            })
            .finally(() => {
              this.isLoading = false;
            });
        })
    );
  }
  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (
        !current.countrylist ||
        current.countrylist.length == 0 ||
        !current.statelist ||
        current.statelist.length == 0 ||
        !current.districtlist ||
        current.districtlist.length == 0 ||
        !current.citylist ||
        current.citylist.length == 0
      ) {
        Promise.all<any>([
          this.sharedService.getstatetvisecityList("", ""),
          this.sharedService.getStateList("", ""),
          this.sharedService.getDistrictList("", ""),
          this.sharedService.getCountyList("", ""),
        ]).then(function (response: any) {
          current.citylist = response[0].value;
          current.statelist = response[1].value;
          current.districtlist = response[2].value;
          current.countrylist = response[3].value;
          resolve();
        });
      } else {
        resolve();
      }
    });
  }
  addAddressOnClick(modalContentAddress) {
    console.log("Item ON Add Address CLICK ", this.item);
    //this.PatientAddressDetail = this.item.PatientAddressDetail;
    this.PatientAddressDetail = new PatientAddressModel();
    this.PatientAddressDetail.patientId = this.item.patientId;
    console.log(
      "PatientAddressDetail ON Add Address CLICK ",
      this.PatientAddressDetail
    );

    this.modalReference = this.commonmethod.OpenNgbModal(
      modalContentAddress,
      false,
      true,
      null,
      "lg",
      "centre-popup-custom"
    );
    this.modalReference.result.then(
      () => {
        console.log("When user closes");
      },
      () => {}
    );
  }
  onAddressSelect(row: any) {
    // console.log("Onselect ", row);
    row.districtId = Guid.EMPTY;
    row.houseNumber = row.encryptedAddressOne;
    row.street = row.encryptedAddressTwo;
    row.location = row.encryptedAddressThree;
    this.CallBackOnSuccess.emit(true);
    this.patientAddressServie.AddressServiceType.next(row);
  }

  closeModal(event) {
    this.modalReference.close();
    this.onAddressSelect(event);
  }
}
