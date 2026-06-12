import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { NgbTypeahead } from "@ng-bootstrap/ng-bootstrap";
import {
  MaskDateInputComponent,
  MatSelectComponent,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";

@Component({
  selector: "ins-exclusion-contracts",
  templateUrl: "./exclusion-contracts.component.html",
  styleUrls: ["./exclusion-contracts.component.scss"],
})
export class ExclusionContractsComponent implements OnInit {
  @ViewChild("instance", { static: true }) instance: NgbTypeahead;
  @ViewChild("listTable", { static: true }) tableComponent: TableComponent;
  @ViewChild("recordStatuts", { static: true })
  public recordStatutsSelect: MatSelectComponent;
  @ViewChild("InactivatedBy", { static: true })
  public InactivatedBySelect: MatSelectComponent;
  @ViewChild("InactivationDate", { static: false })
  InactivationDate: MaskDateInputComponent;
  @Input() tableListName: string = "Exclusion-Contracts-list";
  faPlus = faPlus;
  formGroup = new FormGroup({
    OtherExclusion: new FormControl(null),
    recordStatuts: new FormControl(null),
    InactivatedBy: new FormControl(null),
    InactivationDate: new FormControl(null),
    InactivationRemarks: new FormControl(null),
  });
  tableData: Array<{ srNo: Number; diagnosis: string }>;

  constructor(public translationService: ResourceTranslationService) {}

  ngOnInit(): void {
    this.getTableData();
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          resolve(this.tableData);
        })
    );
  }

  getTableData() {
    this.tableData = [
      {
        srNo: 1,
        diagnosis: "kidney function test",
      },
      {
        srNo: 2,
        diagnosis: "Amniocentesis",
      },
    ];
  }

  public actionColumns: TableActionColumn[] = [
    {
      icon: "delete",
      title: this.translationService.translate("Common.Delete"),
      click: (row: any) => {},
      checkActionEnabled: true,
      enabled: (row: any) => {
        return true;
      },
    },
  ];
}
