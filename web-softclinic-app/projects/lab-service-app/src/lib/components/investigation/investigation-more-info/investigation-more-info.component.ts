import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { InvestigationModel } from '../../../models/investigation-model';
import { FormGroup } from '@angular/forms';
import { MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { InvestigationService } from '../../../services/investigation-service';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedService } from '../../../services/shared.service';
import { AngularEditorConfig } from '@kolkov/angular-editor';

@Component({
  selector: 'lab-investigation-more-info',
  templateUrl: './investigation-more-info.component.html',
  styleUrls: ['./investigation-more-info.component.scss']
})
export class InvestigationMoreInfoComponent implements OnInit {
  @ViewChild('PreparationTimeUomDDL', { static: false })
  public PreparationTimeUomDDLComponent: MatSelectComponent;
  @ViewChild('UomTimeDDL', { static: false })
  public UomTimeDDLComponent: MatSelectComponent;

  @Input()
  item: InvestigationModel;
  @Input()
  submitted: boolean;
  @Input() formGroup: FormGroup;
  //PreparationTimeUomData: any = [];
  //UomTimeData: any = [];
  PreparationTimeUomdisabled: boolean = true;
  MaxTimeRequiredUomdisabled: boolean = true;
  constructor(
    public translationService: ResourceTranslationService,
    private investigationService: InvestigationService,
    private sharedService: SharedService
  ) { }
  config: AngularEditorConfig = {
    editable: true,
    spellcheck: true,
    height: '7rem',
    minHeight: '5rem',
    placeholder: 'Enter text here...',
    translate: 'no',
    customClasses: [
      {
        name: 'quote',
        class: 'quote',
      },
      {
        name: 'redText',
        class: 'redText'
      },
      {
        name: 'titleText',
        class: 'titleText',
        tag: 'h1',
      },
    ],

  };
  get f() {
    return this.formGroup.controls;
  }
  ngOnInit() {
    this.sharedService.getPreparationTimeUOMList("uomTypeId eq 'DURATIONPERIOD'", "").then((response: any) => {
      //this.PreparationTimeUomData = response.value;
      //this.UomTimeData = response.value;
      this.PreparationTimeUomDDLComponent.setDataSource(response.value);
      this.UomTimeDDLComponent.setDataSource(response.value);
    });
  }
  onpreparationTimeUomSelection(id) {
    this.item.preparationTimeUom = id;
  }
  onmaxTimeRequiredUomSelection(id) {
    this.item.maxTimeRequiredUom = id;
	
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }

  onTextValueChange(field) {
    this.item[field.text] = field.value;
	//console.log(field);
		if(field.text=="preparationTime") {
			this.PreparationTimeUomdisabled = false;
		}
		else if(field.text=="maxTimeRequired") {
			this.MaxTimeRequiredUomdisabled = false;
		}
	
	}
  
}
