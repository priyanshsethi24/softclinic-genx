import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormControl, FormGroup, Validators } from "@angular/forms";
import { ErrorResponse } from "pck-api";
import {
  CommonDropdownModel,
  FormValidationService,
  InlineEditableTableComponent,
  CommonMethod,
} from "pck-general-components";
import { TamplateSectionBlockDetailsModel } from "../../models/tamplate-section-block-details-model";
import { SharedService } from "../../services/shared.service";
import { TemplatesectionService } from "../../services/templatesection-service";

@Component({
  selector: "cpoe-tamplatesectionblockdetail",
  templateUrl: "./tamplatesectionblockdetail.component.html",
  styleUrls: ["./tamplatesectionblockdetail.component.scss"],
})
export class TamplatesectionblockdetailComponent implements OnInit {
  @ViewChild("listOfValueTable", { static: true })
  public listOfValueTable: InlineEditableTableComponent;
  @Input()
  data: TamplateSectionBlockDetailsModel[] = [];
  @Input()
  item: TamplateSectionBlockDetailsModel[];
  @Input()
  TamplateSectionFormGroup: FormGroup;
  public checkDuplicate: boolean = false;
  @Input()
  // formGroup: FormGroup;
  @Input()
  submitted: boolean;
  errors: ErrorResponse[];
  Vendorgrid = false;
  formGroup = new FormGroup({});
  portletData: CommonDropdownModel[] = [];

  templateSectionBlockForm = new FormGroup({
    SectionblockPortletName: new FormControl("", Validators.required),
    CustomizedSectionName: new FormControl("", Validators.required),
    multipleColumninrow: new FormControl(null),
    ismandatorySigntamplate: new FormControl(null),
    isSyncPortlet: new FormControl(null),
    expPDFMOBSequence: new FormControl(null),
  });
  userWebhookDetails: any;
  tenantId = this.common.getTokenValue("TenantId");

  constructor(
    private templatesectionService: TemplatesectionService,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public common: CommonMethod
  ) { }

  ngOnInit() {
    this.getSelecationName();
    this.bindcompo();
    this.userWebhookData();
  }

  public async userWebhookData() {
    try {
      if (!this.tenantId?.trim() || this.tenantId === '00000000-0000-0000-0000-000000000000') {
        return;
      }

      this.userWebhookDetails =
        await this.sharedService.getBussinessAcctountWebhookDetailsByTenantId(
          this.tenantId
        );
    } catch(error) {
      console.error("Error fetching webhook details:", error?.message || error);
      console.error("Stack trace:", error?.stack);
    }
  }

  public bindcompo() {
    this.listOfValueTable.bind(
      () =>
        new Promise((resolve, reject) => {
          for(let index = 0; index < this.item.length; index++) {
            this.item[index].srno = index + 1;
          }
          this.item.sort((a, b) => a.sequence - b.sequence);
          resolve(this.item);
        })
    );
    this.listOfValueTable.validateRow = (
      row: TamplateSectionBlockDetailsModel
    ) => {
      var existingType = this.listOfValueTable.dataSource.data.filter(
        (x) =>
          x.sectionblockPortletname === row.sectionblockPortletname &&
          x.customizedSectionname === row.customizedSectionname &&
          x.multipleColumninrow === row.multipleColumninrow &&
          x.ismandatorySigntamplate === row.ismandatorySigntamplate &&
          x.isSyncPortlet === row.isSyncPortlet &&
          x.expPDFMOBSequence === row.expPDFMOBSequence
      );
      if(existingType.length > 1) {
        this.checkDuplicate = true;
        return "Selected identificationType already added.";
      } else {
        this.checkDuplicate = false;
      }
      if(row.customizedSectionname == "" ||
        row.customizedSectionname == null
      ) {
        return "Selected Sectionname can not be blank.";
      }
      return;
    };
    this.listOfValueTable.refresh();
  }

  public getData() {
    return this.listOfValueTable.dataSource.data;
  }
  onSelectFilterCheckbox(event, row) {
    // row.isSyncPortlet = event.checked;
    // this.userInputSequence = event.checked;
    // this.listOfValueTable.refresh();
    if(event.checked === true) {
      row.isSyncPortlet = true;
    } else {
      row.isSyncPortlet = false;
      // this.TamplateSectionFormGroup.controls['expPDFMOBSequence'].clearValidators();
      // this.TamplateSectionFormGroup.updateValueAndValidity();
    }
    // Disable the input box based on the checkbox value for that row
  }
  public additem() {
    // let SrNo = this.getSRNumber();
    let item = new TamplateSectionBlockDetailsModel();
    item.srno = 0;
    item.id = undefined;
    item.listOfValueId = undefined;
    item.customizedSectionname = "";
    item.sectionblockPortletname = "";
    item.multipleColumninrow = true;
    item.ismandatorySigntamplate = true;
    item.isSyncPortlet = false;
    this.listOfValueTable.addItem(item);
    item.srno = this.getSRNumber();
  }
  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(
        (x) => x.field.indexOf("[" + rowIndex + "]." + fieldName) !== -1
      );
      if (error) return error.message;
    }
    return "";
  }
  getSRNumber() {
    let TableRecord = this.listOfValueTable.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math,
        TableRecord.map(function (o) {
          return o.srno;
        })
      );
    }
    return srno + 1;
  }
  getSelecationName() {
    this.templatesectionService.fetchOdata("", "").then((response: any) => {
      this.portletData = response.value;
    });
  }

  getPortletName(id: string) {
    // if(id == null || id == "" || id == undefined) {
    //   return "";
    // } else {
    //   return this.portletData.find(x => x.id === id).displayName;
    // }
    if(this.portletData == undefined ||
      this.portletData == null ||
      this.portletData.length <= 0
    ) {
      return "";
    }
    return this.portletData.find((x) => x.id === id)
      ? this.portletData.find((x) => x.id === id).displayName
      : "";
  }

  ChangeNumber(row: any) {
    var sectionid = row.sectionblockPortletname;
    if(sectionid != undefined) {
      row.customizedSectionname = this.portletData.find(
        (x) => x.id === sectionid
      ).displayName;
    }
  }
}
