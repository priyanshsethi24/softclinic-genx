import { Component, HostListener, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import {
  CommonMethod,
  MatSelectComponent,
  TableActionColumn,
  TableColumn,
  TableComponent,
} from "pck-general-components";

@Component({
  selector: "ins-contract-eligibilities",
  templateUrl: "./contract-eligibilities.component.html",
  styleUrls: ["./contract-eligibilities.component.scss"],
})
export class ContractEligibilitiesComponent implements OnInit {
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("organisation", { static: true })
  OrganisationData: MatSelectComponent;
  @ViewChild("sponser", { static: true }) SponserData: MatSelectComponent;
  @ViewChild("policyDataTable", { static: true })
  PolicyDataTable: TableComponent;
  dataSource: Array<{
    contractcode: string;
    contractname: string;
    contractclass: string;
  }>;
  formGroup: FormGroup;
  faPlus = faPlus;
  @Input() tableListName: string = "Contract-Eligibilities-list";

  constructor(public common: CommonMethod, private router: Router) {}

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.OnAdd();
    }
  }

  ngOnInit(): void {
    this.formGroup = new FormGroup({
      organisationName: new FormControl(""),
      ContractCode: new FormControl(""),
      ContractName: new FormControl(""),
      SponsorName: new FormControl(""),
      DebtorName: new FormControl(""),
    });

    this.getTableData();
    this.PolicyDataTable.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          resolve(this.dataSource);
        })
    );
  }

  public infodetailColumns: TableColumn[] = [
    {
      label: "ContractOrganisation.ContractCode",
      name: "contractcode",
      orderBy: "contractcode",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },

    {
      label: "ContractOrganisation.ContractName",
      name: "contractname",
      orderBy: "contractname",
      isFilterAllowed: true,
      isDefaultColumn: true,
      visible: true,
    },
    {
      label: "ContractOrganisation.ContractClass",
      name: "contractclass",
      orderBy: "contractclass",
      isFilterAllowed: true,
      isDefaultColumn: false,
      visible: true,
    },
  ];

  public actionColumns: TableActionColumn[] = [
    {
      icon: "visibility",
      title: "Common.View",
      click: (row: any) => {},
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Common.Edit",
      click: (row: any) => {},
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "delete",
      title: "Common.Delete",
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "visibility",
      title: "Insurance.ViewInclusion",
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
    {
      icon: "edit",
      title: "Insurance.EditInclusion",
      click: (row: any) => {},
      checkActionEnabled: false,
      enabled: (row: any) => {
        return true;
      },
    },
  ];

  getTableData() {
    this.dataSource = [
      {
        contractcode: "BUPA-ANA001",
        contractname: "BUPA-AL Nahdi-Abdullah-Al-Nahadi",
        contractclass: "VIP",
      },
      {
        contractcode: "BUPA-ANA002",
        contractname: "BUPA-AL Nahdi-Abdullah-Al-Nahadi",
        contractclass: "EXECUTIVE",
      },
      {
        contractcode: "BUPA-ANA003",
        contractname: "BUPA-AL Nahdi-Abdullah-Al-Nahadi",
        contractclass: "GENERAL",
      },
    ];
  }

  close() {
    this.backToList();
  }

  private backToList() {
    this.router.navigate(["/dashboard"]);
  }

  OnAdd() {
    this.router.navigate(["/insurance/general-information"]);
  }
}
