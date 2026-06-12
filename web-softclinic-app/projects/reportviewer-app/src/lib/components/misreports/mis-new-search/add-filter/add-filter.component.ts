import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild,
} from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import {
  CommonDropdownModel,
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { MISReportService } from "../../../../services/misreport.service";
import {
  filterChildData,
  MISReportModel,
} from "../../../../models/report-model";
import { DatePipe } from "@angular/common";

@Component({
  selector: "rpv-add-filter",
  templateUrl: "./add-filter.component.html",
  styleUrls: ["./add-filter.component.css"],
})
export class AddFilterComponent implements OnInit {
  @Input() tableListName: string = "MIS-New-Search-Add-Filter-list";
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  @Input() edititem: MISReportModel;
  @Input() moduleId: string = "";
  @Output() closeModal = new EventEmitter<any>();
  customDate: boolean = false;

  item: filterChildData[];
  filterFields: filterChildData = new filterChildData();

  periodData: CommonDropdownModel[] = [];
  filterTypeData: CommonDropdownModel[] = [];
  operatorTypeData: CommonDropdownModel[] = [];
  moduleData: any = [];
  isDisabled: boolean = true;
  isRequired: boolean = false;
  IsEditMode: boolean;
  directIndex: number = 0;

  formGroup = new FormGroup({
    //period: new FormControl("", Validators.required),
    //fromDate: new FormControl(null),
    //toDate: new FormControl(null),
    filterType: new FormControl("", Validators.required),
    filterField: new FormControl("", Validators.required),
    operatorType: new FormControl("", Validators.required),
    fieldValue: new FormControl("", Validators.required),
  });

  saveFormGroup = new FormGroup({
    period: new FormControl("", Validators.required),
    fromDate: new FormControl(null),
    toDate: new FormControl(null),
  });
  submitted = false;

  constructor(
    public common: CommonMethod,
    public mISReportService: MISReportService,
    private formValidationService: FormValidationService,
    public datepipe: DatePipe,
    public translationService: ResourceTranslationService
  ) {}

  ngOnInit(): void {
    //console.log(this.edititem)
    if (
      this.edititem?.filters.filterChildData &&
      this.edititem?.filters.filterChildData.length > 0
    ) {
      this.item = this.edititem.filters.filterChildData;
    } else {
      this.edititem = new MISReportModel();
      this.item = [];
      this.edititem.filters.filterChildData = [];
    }

    this.BindMasterSearchData(this.moduleId);
    //console.log(this.edititem)
    this.prepareDataSource();
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.item.forEach((element) => {
            /*var month = new Date(element.expiryDate).toLocaleString('en-us', { month: 'short' });
            var year = new Date(element.expiryDate).getFullYear().toString();
            if(year == 'NaN') {
              element.expiryDateShow = '';
            } else {
              element.expiryDateShow = month + '/' + year;
            }*/
            //console.log(this.item)

            /*const periodname = this.periodData.find(x => x.id == element.period);
            if(periodname) {
              element.periodName = periodname.displayName;
            }*/

            const operatorname = this.operatorTypeData.find(
              (x) => x.id == element.operatorType
            );
            if (operatorname) {
              element.operatorTypeName = operatorname.displayName;
            }

            const filtertype = this.filterTypeData.find(
              (x) => x.id == element.filterType
            );
            if (filtertype) {
              element.filterTypeName = filtertype.displayName;
            }

            const fieldname = this.moduleData.find(
              (x) => x.id == element.filterField
            );
            if (fieldname) {
              element.fieldName = fieldname.displayName;
            }

            /*if(element.fromDate) {
              element.fromDateShow = this.datepipe.transform(element.fromDate, this.common.datepipeFormat);
            }
            if(element.toDate) {
              element.toDateShow = this.datepipe.transform(element.toDate, this.common.datepipeFormat);
            }*/
          });
          resolve(this.item);
        })
    );
  }

  onBackClick() {
    this.closeModal.emit();
  }

  onToChange(event) {
    this.edititem.filters.toDate = event;
  }

  onDateChange(datevalue) {
    this.edititem.filters.fromDate = datevalue;
  }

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
      // title: "Delete",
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

  changePeriod(event) {
    //console.log(event)
    this.edititem.filters.period = event;
    if (event == "CUSTOM") {
      this.customDate = true;
      this.isRequired = true;
      this.saveFormGroup.controls["fromDate"].setErrors({ required: true });
      this.saveFormGroup.controls["toDate"].setErrors({ required: true });
      this.saveFormGroup.updateValueAndValidity();
    } else {
      this.customDate = false;
      this.isRequired = false;
      this.saveFormGroup.get("fromDate").setErrors(null);
      this.saveFormGroup.get("fromDate").setValidators(null);
      this.saveFormGroup.get("toDate").setErrors(null);
      this.saveFormGroup.get("toDate").setValidators(null);
      this.saveFormGroup.updateValueAndValidity();
    }
  }

  changeFilterType(event) {
    this.filterFields.filterType = event;
  }

  changeOperatorType(event) {
    this.filterFields.operatorType = event;
  }

  changeField(event) {
    this.filterFields.filterField = event;
  }

  finalsave(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    if (this.saveFormGroup.invalid) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("MISReports.RequiredMsg")
      );
      (button as HTMLElement).removeAttribute("disabled");
      return;
    }
    //console.log(this.edititem)
    this.closeModal.emit(this.edititem);
  }

  save(event) {
    this.formGroup.markAllAsTouched();
    this.addNewFilter();
  }

  deleteItem(row: filterChildData) {
    //let index = this.edititem.filters.filterChildData.findIndex(x => x == row);
    //this.edititem.filters.filterChildData.splice(index, 1);
    // this.tableComponent.refresh();

    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.tableComponent.refresh();
  }

  addNewFilter() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (this.IsEditMode) {
      //console.log(this.edititem);
      //console.log(this.filterFields);
      this.edititem.filters.filterChildData[this.filterFields.directEdit] =
        this.filterFields;
      this.edititem.filters.filterChildData[
        this.filterFields.directEdit
      ].iseditmode = false;
      this.IsEditMode = false;
    } else {
      this.filterFields.directEdit = this.directIndex;
      this.filterFields.iseditmode = false;
      this.directIndex = this.directIndex + 1;
      const fieldname = this.moduleData.find(
        (x) => x.id == this.filterFields.filterField
      );
      if (fieldname) {
        //console.log(fieldname)
        this.filterFields.fieldTableName = fieldname.fieldName;
      }
      //console.log(this.filterFields)
      this.item.push(this.filterFields);
    }
    this.mISReportService.filterItems.next(this.filterFields);
    this.tableComponent.refresh();
    this.filterFields = new filterChildData();
    this.submitted = false;
  }

  private BindMasterSearchData(moduleName): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any>([
        this.mISReportService.fetch_Enum_Data("DateInterval"),
        this.mISReportService.fetch_Enum_Data("FilterType"),
        this.mISReportService.fetch_Enum_Data("OperatorType"),
        this.mISReportService.getModuleFields(moduleName),
      ]).then(function (response: any) {
        current.periodData = response[0];
        current.filterTypeData = response[1];
        current.operatorTypeData = response[2];
        current.moduleData = response[3].body;
        resolve();
      });
    });
  }

  onTextValueChange(field) {
    this.filterFields[field.text] = field.value;
  }

  redirectToEdit(row) {
    const itemInfo = this.edititem.filters.filterChildData.find(
      (x) => x.id == row.stockItemId
    );

    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    //this.edititemIndex = this.item.findIndex(x => x == row);
    this.filterFields = row;
    //this.invName = row.itemName;

    this.IsEditMode = true;
  }
}
