import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup } from "@angular/forms";
import {
  CommonDropdownModel,
  TableActionColumn,
  TableComponent,
  CommonMethod,
  ResourceTranslationService,
  FormValidationService,
} from "pck-general-components";
import { PaperPrintModel } from "../../../models/paper-print-model";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import { PaperPrintService } from "../../../services/paper-print-service";
import { RejectedResponse } from "pck-api";

@Component({
  selector: "cmn-report-configuration",
  templateUrl: "./report-configuration.component.html",
  styleUrls: ["./report-configuration.component.scss"],
})
export class ReportConfigurationComponent implements OnInit {
  @Input() tableListName: string = "Report-Configuration-list";
  submitted: boolean;
  PaperSettingformgroup: FormGroup;
  itemPaper: PaperPrintModel = new PaperPrintModel();
  item: PaperPrintModel[] = [];
  defaultPrintData: CommonDropdownModel[] = [];
  hospitalData: CommonDropdownModel[] = [];
  @ViewChild("listTable", { static: true })
  public tableComponent: TableComponent;
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    sanitize: false,
    height: "15rem",
    minHeight: "5rem",
    placeholder: "Enter text here...",
    translate: "no",
  };

  constructor(
    public common: CommonMethod,
    public translationService: ResourceTranslationService,
    public paperPrintService: PaperPrintService,
    private formValidationService: FormValidationService
  ) {}

  ngOnInit(): void {
    this.BindPaperSettingformgroup();
    this.prepareDataSource();
  }

  BindPaperSettingformgroup() {
    this.PaperSettingformgroup = new FormGroup({
      Name: new FormControl(""),
      reportCss: new FormControl(""),
      templateFormate: new FormControl(""),
    });
  }

  public prepareDataSource() {
    this.tableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.paperPrintService
            .getPaperPrintLists(filter)
            .then((response: any) => {
              this.item = response.body;
              resolve(this.item);
            });
        })
    );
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
  ];

  redirectToEdit(row: any) {
    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.paperPrintService.getPaperPrintDetail(row.id).then((response: any) => {
      this.itemPaper = response;
    });
  }

  get f() {
    return this.PaperSettingformgroup.controls;
  }

  onTextValueChange(event) {
    this.itemPaper[event.text] = event.value;
  }

  OnPrintSave(event) {
    const button =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    button.setAttribute("disabled", true);
    try {
      this.PaperSettingformgroup.markAllAsTouched();
      this.submitted = true;
      if (this.PaperSettingformgroup.invalid) {
        (button as HTMLElement).removeAttribute("disabled");
        return;
      }

      if (this.itemPaper.id) {
        this.paperPrintService.update(this.itemPaper).then(
          () => {
            this.formValidationService.showSuccessToast(
              this.translationService.translate("Common.UpdateMsg")
            );
            (button as HTMLElement).removeAttribute("disabled");
            this.OnPrintCancel();
          },
          (rejected: RejectedResponse) => {
            (button as HTMLElement).removeAttribute("disabled");
            this.formValidationService.BindServerErrors(
              this.PaperSettingformgroup,
              rejected
            );
          }
        );
      }
    } catch (error) {
      (button as HTMLElement).removeAttribute("disabled");
    }
  }

  OnPrintCancel() {
    this.itemPaper = new PaperPrintModel();
    this.PaperSettingformgroup.reset();
    this.item.forEach((s) => (s.iseditmode = false));
  }

  onTextAreaValueChange(field) {
    this.itemPaper[field.text] = field.value;
  }
}
