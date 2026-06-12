import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { TableComponent } from "pck-general-components";

@Component({
  selector: "acc-standard-tariffs",
  templateUrl: "./standard-tariffs.component.html",
  styleUrls: ["./standard-tariffs.component.scss"],
})
export class StandardTariffsComponent implements OnInit {
  formGroup: FormGroup;
  @ViewChild("tariffsDataTable", { static: true })
  TariffsDataTable: TableComponent;
  @ViewChild("tariffServiceDataTable", { static: true })
  TariffServiceDataTable: TableComponent;
  @Input() tableListName: string = "Standard-Tariffs-list";
  dataSource: Array<{
    code: string;
    name: string;
    group: string;
    type: string;
    standardprice: number;
    debtorprice: number;
  }>;
  tableData: Array<{
    serviceCode: string;
    serviceName: string;
    stdPrice: number;
    debtorPrice: number;
    stdGeneral: number;
    debtorGeneral: number;
    stdTwin: number;
  }>;
  selectedtabIndex: 0;
  constructor(private router: Router) {}

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      headerName: new FormControl(),
      organizationName: new FormControl(),
      currency: new FormControl(),
      startDate: new FormControl(),
      endDate: new FormControl(),
    });
    this.getTableData();
    this.getServiceData();
    this.TariffsDataTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          resolve(this.dataSource);
        })
    );
    this.TariffServiceDataTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          resolve(this.tableData);
        })
    );
  }

  step = 0;
  setStep(index: number) {
    this.step = index;
  }

  getTableData() {
    this.dataSource = [
      {
        code: "LA0365",
        name: "Acid Fast Bacilii Histological Stain(zn)",
        group: "Laboratory",
        type: "Investigation",
        standardprice: 250.0,
        debtorprice: 212.0,
      },
      {
        code: "LA0139",
        name: "Alpha Fetoprotein Serum",
        group: "Laboratory",
        type: "Investigation",
        standardprice: 290.0,
        debtorprice: 246.0,
      },
      {
        code: "LA0365",
        name: "Acid Fast Bacilii Histological Stain(zn)",
        group: "Laboratory",
        type: "Investigation",
        standardprice: 250.0,
        debtorprice: 212.0,
      },
      {
        code: "LA0139",
        name: "Alpha Fetoprotein Serum",
        group: "Laboratory",
        type: "Investigation",
        standardprice: 290.0,
        debtorprice: 246.0,
      },
      {
        code: "LA0365",
        name: "Acid Fast Bacilii Histological Stain(zn)",
        group: "Laboratory",
        type: "Investigation",
        standardprice: 250.0,
        debtorprice: 212.0,
      },
      {
        code: "LA0139",
        name: "Alpha Fetoprotein Serum",
        group: "Laboratory",
        type: "Investigation",
        standardprice: 290.0,
        debtorprice: 246.0,
      },
    ];
  }
  getServiceData() {
    this.tableData = [
      {
        serviceCode: "LAO365",
        serviceName: "Acid Fast Bacilii Histological Stain(zn)",
        stdPrice: 250,
        debtorPrice: 212.5,
        stdGeneral: 250,
        debtorGeneral: 212.5,
        stdTwin: 212.5,
      },
      {
        serviceCode: "LAO139",
        serviceName: "Alpha Fetoprotein Serum",
        stdPrice: 290,
        debtorPrice: 256.5,
        stdGeneral: 290,
        debtorGeneral: 212.5,
        stdTwin: 213.5,
      },
      {
        serviceCode: "LAO365",
        serviceName: "Acid Fast Bacilii Histological Stain(zn)",
        stdPrice: 250,
        debtorPrice: 212.5,
        stdGeneral: 250,
        debtorGeneral: 212.5,
        stdTwin: 212.5,
      },
      {
        serviceCode: "LAO139",
        serviceName: "Alpha Fetoprotein Serum",
        stdPrice: 290,
        debtorPrice: 256.5,
        stdGeneral: 290,
        debtorGeneral: 212.5,
        stdTwin: 213.5,
      },
    ];
  }
  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }
}
