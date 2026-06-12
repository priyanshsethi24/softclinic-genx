import { Component, OnInit, Input, ViewChild } from "@angular/core";
import {
  CommonDropdownModel,
  ResourceTranslationService,
  InlineEditableTableComponent,
} from "pck-general-components";
import { DrugGenericService } from '../../../services/druggeneric-service';
import { DrugFormService } from '../../../services/drugform-service';
import { DrugGenericsFormStrengthModel } from '../../../models/druggenericsformstrength-model';
import { SharedService } from '../../../services/shared.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'pharmacy-druggeneric-forms-and-strengths',
  templateUrl: './druggeneric-forms-and-strengths.component.html',
  styleUrls: ['./druggeneric-forms-and-strengths.component.scss']
})
export class DruggenericFormsAndStrengthsComponent implements OnInit {
  @ViewChild('formStrengthModelList', { static: true })
  public formStrengthModelList: InlineEditableTableComponent;

  @ViewChild('formStrengthModelList', { static: true })
  private tableComponent: InlineEditableTableComponent;


  @Input() data: DrugGenericsFormStrengthModel[] = [];
  @Input() submitted: boolean;
  title: string;

  DrugFormData: CommonDropdownModel[];
  UOMData: CommonDropdownModel[];

  DrugGenericInlineForm = new FormGroup({
    DrugGenericId: new FormControl("", Validators.required),
    Strength: new FormControl("", Validators.required),
    UOM: new FormControl("", Validators.required)

  });

  constructor(
    public translationService: ResourceTranslationService,
    private drugFormService: DrugFormService,
    private drugServiceUOM: DrugGenericService,
    private sharedService: SharedService
  ) { }

  ngOnInit() {
    this.drugFormService.fetchOdata("", "").then((response: any) => {
      this.DrugFormData = response.value;
    });

    this.sharedService.getUOMList("uomTypeId eq 'INVENTORYUOM'", "").then((response: any) => {
      this.UOMData = response.value;
    });

    this.fetchData();
  }


  public getData() {
    const data = this.formStrengthModelList.dataSource.data;
    return data;
  }

  getUOMTitle(id: string) {
    if (this.UOMData == undefined || this.UOMData == null || this.UOMData.length <= 0)
      return "";
    return this.UOMData.find(x => x.id === id).name;
  }
  getFormName(id: string) {
    if (this.DrugFormData == undefined || this.DrugFormData == null || this.DrugFormData.length <= 0)
      return "";
    return this.DrugFormData.find(x => x.id === id).displayName;
  }
  public fetchData() {
    this.formStrengthModelList.bind(() =>
      new Promise((resolve) => {
        resolve(this.data);
      })
    );
    //this.item = this.masterdata;
    //this.item = this.masterdata;
    this.tableComponent.validateRow = ((row: DrugGenericsFormStrengthModel) => {
      if(row.strength < 1) {
        return 'Strength must be greater than 0.';
      }
    });
    this.tableComponent.refresh();
  }
  Additem() {
    let item1 = new DrugGenericsFormStrengthModel();
    item1.id = undefined;
    item1.formCode = undefined;
    item1.strength = 1;
    item1.strengthUom = undefined;

    this.formStrengthModelList.addItem(item1);


  }
}
