import { DatePipe } from "@angular/common";
import {
  Component,
  Input,
  OnInit,
  TemplateRef,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { NgbModalRef } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonDropdownModel,
  CommonMethod,
  Filter,
  FormValidationService,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { PackageModel, SearchPackageModel } from "../../models/package-model";
import { PackageService } from "../../services/package-service";
import { SharedService } from "../../services/shared.service";

@Component({
  selector: "cmn-list-package",
  templateUrl: "./list-package.component.html",
  styleUrls: ["./list-package.component.css"],
})
export class ListPackageComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  private tableComponent: TableComponent;
  @ViewChild("modalContent", { static: true }) modalContent: TemplateRef<any>;
  @Input() tableListName: string = "Package-list";
  modalReference: NgbModalRef;
  item: PackageModel;
  itemSearch: SearchPackageModel = new SearchPackageModel();
  formGroup = new FormGroup({
    packageCode: new FormControl(null),
    packageName: new FormControl(null),
    packageType: new FormControl(null),
    visitType: new FormControl(null),
    gender: new FormControl(null),
    serviceGroupId: new FormControl(null),
  });

  ServiceGroupdata: CommonDropdownModel[] = [];
  ApplicableGenderData: CommonDropdownModel[] = [];
  ApplicableVisitTypeData: CommonDropdownModel[] = [];
  packageTypeData: CommonDropdownModel[] = [];
  packageCetagoryData: CommonDropdownModel[] = [];

  packageCode: string;
  packageName: string;
  packageType: string;
  visitType: string;
  gender: string;
  serviceGroupId: string;

  constructor(
    public commonmethod: CommonMethod,
    public datepipe: DatePipe,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private sharedService: SharedService,
    private packageService: PackageService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.BindMaster();
    this.prepareDataSource();
  }

  private prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.ProcessDataMapping(filter).then((response: any) => {
            resolve(response);
          });
        }),
    );
  }

  private ProcessDataMapping(filter: Filter): Promise<void> {
    return new Promise((resolve, reject) => {
      ////const selectedId = this.selectedCodeId ? this.selectedCodeId : this.selectedNameId;
      this.packageService
        .getPackages(filter, "")
        .then((response: any) => {
          if (response?.body) {
            response.body = response.body.map(item => {
              const packageType = this.packageTypeData.find(pt => pt.id === item.packageType);
              return { ...item, packageTypeName: packageType?.name || item.packageType };
            });
          }
          resolve(response);
        })
        .catch((reason) => {
          reject(reason);
        });
    });
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Common.Delete",
      click: (row: any) => {
        //this.declineRequest(row);
      },
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  create() {
    this.item = new PackageModel();
    ////this.Modalpopup();
    this.router.navigate(["generalmaster/packages-detail/create"]);
  }

  redirectToEdit(row: PackageModel) {
    this.item = new PackageModel();
    this.item.id = row.id;
    this.router.navigate(["generalmaster/packages-detail/edit", row.id]);
    ////this.Modalpopup();
  }

  Modalpopup() {
    this.modalReference = this.commonmethod.OpenNgbModal(
      this.modalContent,
      false,
      true,
      null,
      "lg",
      "modal-fullscreen appointment-custom",
    );
    this.modalReference.result.then(
      () => {},
      (resolve) => {},
    );
  }

  OnModalContentClose() {
    this.modalReference.close();
    this.tableComponent.refresh();
  }

  searchPacakge(event) {
    this.packageCode = event.packageCode;
    this.packageName = event.packageName;
    this.packageType = event.packageType;
    this.visitType = event.visitType;
    this.gender = event.gender;
    this.serviceGroupId = event.serviceGroupId;
    this.tableComponent.refresh();
  }

  clearAll() {
    this.itemSearch = new SearchPackageModel();
    this.packageCode = "";
    this.packageName = "";
    this.packageType = "";
    this.visitType = "";
    this.gender = "";
    this.serviceGroupId = "";
    this.tableComponent.refresh();
  }

  private BindMaster(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.sharedService.getservicesGroup("type eq 'servicegroup'", ""),
        this.sharedService.fetch_Enum_From_CPOEService("AppointmentGender"),
        this.sharedService.getApplicableVisitType("", ""),
        this.sharedService.fetchPackageMasterOData("", ""),
      ]).then(function (response) {
        current.ServiceGroupdata = response[0].value;
        current.ApplicableGenderData = response[1];
        current.ApplicableVisitTypeData = response[2].value;
        current.packageTypeData = response[3].value;
        console.log('packageTypeData:', current.packageTypeData);
        resolve();
      });
    });
  }

  onserviceGroupIdSelection(event) {
    this.itemSearch.serviceGroupId = event;
  }

  onapplicableGenderSelection(event) {
    this.itemSearch.gender = event;
  }

  onApplicableTypeSelection(id) {
    this.itemSearch.visitType = id;
  }
  onPackageSelection(event) {
    this.itemSearch.packageType = event;
  }

  onTextValueChange(field) {
    this.itemSearch[field.text] = field.value;
  }
}
