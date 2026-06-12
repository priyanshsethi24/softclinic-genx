import { Component, Input, OnInit, ViewChild } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { AngularEditorConfig } from "@kolkov/angular-editor";
import {
  CommonMethod,
  FormValidationService,
  ResourceTranslationService,
  TableActionColumn,
  TableComponent,
} from "pck-general-components";
import { ResultEntryTemplate } from "../../../../models/investigation-result-entry-configuration-detail";
import { SharedService } from "../../../../services/shared.service";

@Component({
  selector: "lab-result-entry-template",
  templateUrl: "./result-entry-template.component.html",
  styleUrls: ["./result-entry-template.component.css"],
})
export class ResultEntryTemplateComponent implements OnInit {
  @ViewChild("listTable", { static: true })
  public TemplateTableComponent: TableComponent;
  @Input() item: ResultEntryTemplate[];
  @Input() formGroup: FormGroup;
  @Input() submitted: boolean;
  @Input() disableAllFields: boolean = false;
  @Input() tableListName: string = "Result-Entry-Template-list";
  templateData: any;

  IsEditMode: boolean;
  edititemIndex: number = 0;
  directIndex: number = 0;
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: "7rem",
    minHeight: "5rem",
    placeholder: "Enter text here...",
    translate: "no",
    customClasses: [
      {
        name: "quote",
        class: "quote",
      },
      {
        name: "redText",
        class: "redText",
      },
      {
        name: "titleText",
        class: "titleText",
        tag: "h1",
      },
    ],
  };

  templateInfo: ResultEntryTemplate = new ResultEntryTemplate();

  constructor(
    public translationService: ResourceTranslationService,
    public common: CommonMethod,
    private formValidationService: FormValidationService,
    private sharedService: SharedService
  ) {}

  ngOnInit(): void {
    this.sharedService
      .getInvestigationTypeList("InvestigationResultType eq 'TEMPLATE'", "")
      .then((response: any) => {
        response.value.forEach((element) => {
          element.displayName = element.name;
        });
        this.templateData = response.value;
        this.prepareDataSource();
      });
  }

  get f() {
    return this.formGroup.controls;
  }

  public prepareDataSource() {
    this.TemplateTableComponent.bind(
      (filter) =>
        new Promise((resolve, reject) => {
          this.item.forEach((element) => {
            const tempname = this.templateData.find(
              (x) => x.id === element.templateId
            );
            if (tempname) {
              element.templateName = tempname.displayName;
            }
          });
          resolve(this.item);
        })
    );
    this.TemplateTableComponent.refresh();
  }

  onTemplateChnage(id) {
    this.templateInfo.templateId = id;
  }

  onCheckboxCheck(event) {
    console.log(event.target);
    if ((event.target as HTMLInputElement).checked) {
      this.templateInfo.isDefault = true;
    } else {
      this.templateInfo.isDefault = false;
    }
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

  redirectToEdit(row) {
    //const itemInfo = this.allItem.itemBatch.find(x => x.stockItemCode == row.stockItemCode);
    //this.batchDisabled = true;

    this.item.forEach((s) => (s.iseditmode = false));
    this.item.find((x) => x == row).iseditmode = true;
    this.edititemIndex = this.item.findIndex((x) => x == row);
    row.directEdit = this.edititemIndex;
    this.templateInfo = row;
    this.IsEditMode = true;
  }

  deleteItem(row: ResultEntryTemplate) {
    let index = this.item.findIndex((x) => x == row);
    this.item.splice(index, 1);
    this.TemplateTableComponent.refresh();
  }

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    this.formGroup.markAllAsTouched();
    this.addNewTemplate();
  }

  addNewTemplate() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return;
    }

    if (this.templateInfo.templateId == undefined) {
      this.formValidationService.showFailerToast(
        this.translationService.translate("Investigation.TemplateTextRequired")
      );
      return;
    }

    if (this.item.length == 0) {
      this.templateInfo.isDefault = true;
    } else {
      if (this.templateInfo.isDefault == true) {
        this.TemplateTableComponent.dataSource.data.forEach((element) => {
          if (
            element.templateId == this.templateInfo.templateId &&
            element.isDefault == this.templateInfo.isDefault
          ) {
            element.isDefault = true;
          } else {
            element.isDefault = false;
          }
        });
      }
    }

    this.templateInfo.resultEntryConfigurationDetailCode = "";

    if (this.IsEditMode) {
      this.item[this.edititemIndex] = this.templateInfo;
      this.item[this.edititemIndex].iseditmode = false;
    } else {
      this.templateInfo.directEdit = this.directIndex;
      this.directIndex = this.directIndex + 1;
      this.item.push(this.templateInfo);
    }
    //this.goodsReceiptService.batchInfoDetails.next(this.templateInfo);
    this.TemplateTableComponent.refresh();
    this.templateInfo = new ResultEntryTemplate();
    this.submitted = false;
    //this.formGroup.markAsUntouched();
    //this.formGroup.updateValueAndValidity();
    console.log(this.item);
  }

  onClearClick() {
    this.formGroup.reset();
    this.templateInfo = new ResultEntryTemplate();
  }

  getData() {
    return this.TemplateTableComponent.dataSource.data;
  }
}
