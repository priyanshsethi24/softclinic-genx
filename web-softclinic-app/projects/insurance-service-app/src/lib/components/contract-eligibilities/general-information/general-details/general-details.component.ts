import { Component, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { InlineEditableTableComponent, MaskDateInputComponent, MatSelectComponent } from 'pck-general-components';

@Component({
  selector: 'ins-general-details',
  templateUrl: './general-details.component.html',
  styleUrls: ['./general-details.component.scss']
})
export class GeneralDetailsComponent implements OnInit {
  IsCheckVisitVisibility: boolean = true;
  @ViewChild('dateControlendcreatedDateDate', { static: false }) dateControlendcreatedDateDate: MaskDateInputComponent;
  @ViewChild("tableComponent", { static: true }) public TableComponent: InlineEditableTableComponent;
  @ViewChild("maximumtableComponent", { static: true }) public MaximumTableComponent: InlineEditableTableComponent;
  @ViewChild("discountTableData", { static: true }) public DiscountTableComponent: InlineEditableTableComponent;
  @ViewChild("ChargeType", { static: true }) public ChargeTypeSelect: MatSelectComponent;
  @ViewChild("chargePattern", { static: true }) public chargePatterneSelect: MatSelectComponent;
  maxTabData: Array<{ VisitType: string, MinAmount: string, MinAmountInr: string, MaxAmount: string, MaxAmountInr: string }>;
  dropdownSettings: IDropdownSettings = {};
  tableData: Array<{
    VisitType: string,
    ChargeType: string,
    ChargeValue: string,
    ChargePattern: string,
    PaymentCharge: string,
    PaymentValue: string
  }>;
  formGroup: FormGroup;
  debtorgroup = [
    "xxxxxxxxxx",
    "xxxxxxxxxx",
    "xxxxxxxxxx",
  ];
  facilityList = [
    "JVS Super Speciality Hospital",
    "JVS Cardiac Hospital",
    "JVS Obg and Gynecology Hospital"
  ]

  isvisittab: boolean = true;
  isstandardtab: boolean = true;

  constructor() { }

  ngOnInit(): void {
    this.isvisittab = true;
    this.tableData = [
      {
        VisitType: 'Out Patient(OP)',
        ChargeType: '',
        ChargeValue: '',
        ChargePattern: '',
        PaymentCharge: '',
        PaymentValue: '',
      },
      {
        VisitType: 'In Patient(OP)',
        ChargeType: '',
        ChargeValue: '',
        ChargePattern: '',
        PaymentCharge: '',
        PaymentValue: '',
      },
      {
        VisitType: 'Emergency',
        ChargeType: '',
        ChargeValue: '',
        ChargePattern: '',
        PaymentCharge: '',
        PaymentValue: '',
      },
      {
        VisitType: 'Home Care(HC)',
        ChargeType: '',
        ChargeValue: '',
        ChargePattern: '',
        PaymentCharge: '',
        PaymentValue: '',
      },
    ]
    this.maxTabData = [
      {
        VisitType: 'Out Patient(OP)',
        MinAmount: '',
        MinAmountInr: '',
        MaxAmount: '',
        MaxAmountInr: ''
      },
      {
        VisitType: 'In Patient(OP)',
        MinAmount: '',
        MinAmountInr: '',
        MaxAmount: '',
        MaxAmountInr: ''
      },
      {
        VisitType: 'Emergency',
        MinAmount: '',
        MinAmountInr: '',
        MaxAmount: '',
        MaxAmountInr: ''
      },
      {
        VisitType: 'Home Care(HC)',
        MinAmount: '',
        MinAmountInr: '',
        MaxAmount: '',
        MaxAmountInr: '',
      },
    ]
    this.formGroup = new FormGroup({
      startDate: new FormControl(""),
      endDate: new FormControl(""),
      visitType: new FormControl(""),
      identification: new FormControl(""),
      chargeType: new FormControl(""),
      deductValue: new FormControl(""),
      maxAge: new FormControl(""),
      minAge: new FormControl(""),
      minYears: new FormControl(""),
      maxYears: new FormControl(""),
      discountCharge: new FormControl(""),
      chargeValue: new FormControl(""),
      chargePattern: new FormControl(""),
      paymentCharge: new FormControl(""),
      paymentValue: new FormControl(""),
      MaxINR: new FormControl(""),
      MinINR: new FormControl(""),
      discValue: new FormControl(""),
      minAmountInr: new FormControl(""),
      maxAmountInr: new FormControl("")
    })
    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: false,
      itemsShowLimit: 3,
      allowSearchFilter: false,
    };
    this.TableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
    this.DiscountTableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.tableData);
      })
    );
    this.MaximumTableComponent.bind(() =>
      new Promise((resolve, reject) => {
        resolve(this.maxTabData);
      })
    );

    //this.radioChangeService('ISVISIT');
  }
  radioChangeService(value: string) {
    console.log(value)
    if(value == 'ISVISIT') {
      // alert(1);
      this.isvisittab = true;
      this.isstandardtab = false;
      //this.IsCheckVisitVisibility = true;
      this.TableComponent.dataSource.data = this.tableData;
      this.TableComponent.refresh();
    } else {
      // this.IsCheckVisitVisibility = false;
      this.isvisittab = false;
      this.isstandardtab = true;
    }
  }
}
