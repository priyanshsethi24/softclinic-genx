import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  InlineEditableTableComponent,
  MaskDateInputComponent,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { AdmissionAccompaniedDetailsModel } from "../../../models/directadmission-model";
import { SharedService } from "../../../services/SharedService";
@Component({
  selector: "ipd-admission-accompanied",
  templateUrl: "./admission-accompanied.component.html",
  styleUrls: ["./admission-accompanied.component.scss"],
})
export class AdmissionAccompaniedComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @ViewChild("relationship") public RelationPrefixComponent: MatSelectComponent;

  @ViewChild("employeeprefixDDL", { static: true })
  public employeeprefixDDLComponent: MatSelectComponent;
  @Input() tableListName: string = "Admission-Accompanied-list";
  @Input() item: AdmissionAccompaniedDetailsModel[];
  @Input() click: boolean = false;
  @Output() onNewRowEducationAdd = new EventEmitter<any>();

  formGroup = new FormGroup({
    prefixId: new FormControl(null),
    personName: new FormControl(null),
    age: new FormControl(null, Validators.pattern("^[0-9]+$")),
    // age: new FormControl(null, [Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"), Validators.maxLength(3), Validators.minLength(3)]),
    gender: new FormControl(null),
    relationship: new FormControl(null),
    address: new FormControl(null),
    mobilePhone: new FormControl(null, [
      Validators.pattern("^((\\+91-?)|0)?[0-9]{10}$"),
      Validators.maxLength(17),
      Validators.minLength(10),
    ]),
    officePhone: new FormControl(null),
    homePhone: new FormControl(null),
    emailId: new FormControl(null, Validators.email),
  });

  itemAccom: AdmissionAccompaniedDetailsModel =
    new AdmissionAccompaniedDetailsModel();
  prefixData: any;
  genderData: CommonDropdownModel[] = [];
  relationshipData: CommonDropdownModel[] = [];
  faPlus = faPlus;
  personNamevalidation: boolean = false;
  submitted: boolean = false;
  IsEditMode: boolean;
  edititemIndex: number = 0;

  public actionColumns: TableActionColumn[] = [
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {
        this.redirectToEdit(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Delete",
      click: (row: any) => {
        this.deleteItem(row);
      },
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  constructor(
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    public sharedservice: SharedService
  ) {}

  ngOnInit(): void {
    if (!this.item) {
      this.item = [];
    }
    this.sharedservice
      .fetctOdataPatientPrefix(
        "prefixType eq 'GEENRALPREFIX'",
        "id,name,displayName,applicableGender"
      )
      .then((response: any) => {
        this.prefixData = response.value;
      });

    this.sharedservice
      .fetch_Enum_From_CPOEService("AppointmentGender")
      .then((response) => {
        this.genderData = response;
      });

    this.sharedservice.getRelationship("", "").then((response: any) => {
      if (this.RelationPrefixComponent)
        this.RelationPrefixComponent.setDataSource(response.value);
      this.relationshipData = response.value;
    });
    this.prepareDataSource();
  }

  redirectToEdit(row: AdmissionAccompaniedDetailsModel) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    this.itemAccom = row;
    this.IsEditMode = true;
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.formGroup.markAllAsTouched();
    // this.personNamevalidation = false
    this.additemAccom();
  }

  selecedfield(event) {
    if (event) {
      this.click = true;
    } else {
      this.itemAccom.mobilePhone = null;
      this.CheckAllField();
    }
  }

  CheckAllField(): boolean {
    if (this.itemAccom.mobilePhone == undefined) {
      this.click = false;
      return true;
    } else {
      this.click = true;
      return false;
    }
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.BindMasterData().then(() => {
            this.item.forEach((element) => {
              const relationinfo = this.relationshipData.find(
                (x) => x.id === element.relationship
              );
              if (relationinfo) {
                element.relationshipName = relationinfo.displayName;
              }
            });
            resolve(this.item);
          });
        })
    );
  }

  private BindMasterData(): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getRelationship("", ""),
      ]).then(function (response: any) {
        current.relationshipData = response[0].value;
        resolve();
      });
    });
  }

  additemAccom() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.itemAccom;
      this.item[this.edititemIndex].iseditmode = false;
    } else if (this.item.length < 3) {
      this.item.push(this.itemAccom);
    } else {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Common.MaxtThreeAdd")
      );
    }
    this.tableComponent.refresh();
    this.IsEditMode = false;
    this.itemAccom = new AdmissionAccompaniedDetailsModel();
    this.submitted = false;
    this.formGroup.markAsUntouched();
    this.formGroup.updateValueAndValidity();
    this.click = false;
  }

  onClearClick() {
    this.formGroup.reset();
    this.itemAccom = new AdmissionAccompaniedDetailsModel();
    this.IsEditMode = false;
    if (this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    //this.personNamevalidation = false
    this.click = false;
  }

  selectCondition(event) {
    this.itemAccom[event.text] = event.value;
  }

  onTextValueChange(field) {
    this.itemAccom[field.text] = field.value;
    if (this.itemAccom.personName && this.itemAccom.personName != null) {
      this.personNamevalidation = true;
    } else {
      this.personNamevalidation = false;
    }
  }

  onRelationChange(id) {
    this.itemAccom.relationship = id;
  }

  public deleteItem(id: AdmissionAccompaniedDetailsModel) {
    //var _item = this.item.filter(x => x.id == id)[0];
    console.log(id);
    if (id != null && id != undefined) {
      var indx = this.item.indexOf(id);
      this.item.splice(indx, 1);
    }
    this.tableComponent.refresh();
  }

  public getData() {
    const data = this.tableComponent.dataSource.data;
    return data;
  }

  ongenderSelection(id) {
    this.itemAccom.gender = id;
    if (
      this.itemAccom.prefixId == "" ||
      this.itemAccom.prefixId == undefined ||
      this.itemAccom.prefixId != null
    ) {
      var data = this.prefixData.filter((x) => x.applicableGender == id);
      this.employeeprefixDDLComponent.setDataSource(data);
    }
  }

  onprefixSelection(event) {
    this.itemAccom.prefixId = event;
    var id = event;
    if (id) {
      this.sharedservice.getPatPrefixListSingle(id).then((response) => {
        this.itemAccom.gender = response["applicableGender"];
      });
    } else {
      this.itemAccom.gender = "";
    }
  }
}
