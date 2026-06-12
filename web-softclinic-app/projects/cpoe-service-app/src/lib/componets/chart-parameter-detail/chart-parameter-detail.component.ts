import { Component, OnInit, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { VitalSignChartConfigurationModel } from '../../models/vital-sign-chart-configuration-model';
import { InlineEditableTableComponent, CommonDropdownModel, FormValidationService, ResourceTranslationService, MatSelectComponent } from 'pck-general-components';
import { VitalSignChartConfigurationService } from '../../services/vital-sign-chart-configuration-service';
import { ErrorResponse } from 'pck-api';
import { SharedService } from '../../services/shared.service';
import { ChartParameterDetailModel } from '../../models/chart-parameter-detail-model';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { validateVerticalPosition } from '@angular/cdk/overlay';

@Component({
  selector: 'cpoe-chart-parameter-detail',
  templateUrl: './chart-parameter-detail.component.html',
  styleUrls: ['./chart-parameter-detail.component.scss']
})
export class ChartParameterDetailComponent implements OnInit {

  @ViewChild('vitalSignParameterNameList', { static: true })
  public vitalSignParameterNameListComponent: MatSelectComponent;
  @Input() item: ChartParameterDetailModel[];
  public itemVital: ChartParameterDetailModel = new ChartParameterDetailModel();

  vitalSignParameterNameData: any = [];
  vitalSignChartSectionData: CommonDropdownModel[] = [];
  vitalSignPositionsnData: CommonDropdownModel[] = [];
  vitalMeasurementSiteData: CommonDropdownModel[] = [];
  vitalSourceData: CommonDropdownModel[] = [];
  vitalRhythmData: CommonDropdownModel[] = [];
  vitalVolumeData: CommonDropdownModel[] = [];
  vitalOxygenSourceData: CommonDropdownModel[] = [];
  vitalOxygenFlowRateData: CommonDropdownModel[] = [];
  vitalCharacterData: CommonDropdownModel[] = [];
  isFormulaFlage: boolean = false;
  pointerNone = 'none';
  @Output() onNewRowVitalSignChartAdd = new EventEmitter<any>();

  @ViewChild('ChartParameterDetailTable', { static: true })
  public chartParameterDetailComponent: InlineEditableTableComponent;
  dropdownSettings: IDropdownSettings = {};
  showAll = true;
  ShowFilter = false;
  formGroup: FormGroup;

  public errors: ErrorResponse[] = [];
  IsEditMode: boolean;
  edititemIndex: number;
  submitted: boolean;

  Formula: string = "weight(kg) ÷ height^ 2(m)"
  vitalSign: any = [];
  constructor(private vitalSignChartConfigurationService: VitalSignChartConfigurationService,
    private formValidationService: FormValidationService,
    private sharedService: SharedService,
    public translationService: ResourceTranslationService,
    private modalService: NgbModal) { }

  ngOnInit() {
    this.fetchData();


    this.dropdownSettings = {
      singleSelection: false,
      defaultOpen: false,
      idField: "id",
      textField: "displayName",
      selectAllText: "Select All",
      unSelectAllText: "UnSelect All",
      enableCheckAll: this.showAll,
      itemsShowLimit: 10,
      allowSearchFilter: this.ShowFilter,
    };
    if (this.item.find(x => x.iseditmode == true)) {
      this.itemVital = this.item.find(x => x.iseditmode == true);
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);

    }
    this.formGroup = new FormGroup({
      VitalSignParameterName: new FormControl("", Validators.required),
      VitalSignChartSection: new FormControl(null),
      FormulaItem: new FormControl(null),
      VitalFormula: new FormControl(null),
      ShowPosition: new FormControl(null),
      Positions: new FormControl(null),
      ShowMeasurementFrom: new FormControl(null),
      ShowSource: new FormControl(null),
      ShowRhythm: new FormControl(null),
      Rhythm: new FormControl(null),
      ShowVolume: new FormControl(null),
      Volume: new FormControl(null),
      Character: new FormControl(null),
      ShowCharacter: new FormControl(null),
      ShowOxygenSource: new FormControl(null),
      OxygenSource: new FormControl(null),
      ShowFlowRate: new FormControl(null),
      OxygenFlowRate: new FormControl(null),
      MeasurementSite: new FormControl(null),
      Source: new FormControl(null),
      SequenceNumber: new FormControl("", Validators.required)
    });
  }


  onBackClick() {
    this.itemVital = new ChartParameterDetailModel();
    this.IsEditMode = false;
    if(this.item.length > 0) {
      this.item[this.edititemIndex].iseditmode = false;
    }
    this.modalService.dismissAll();
  }
  public fetchData() {
    this.getParameterName();
    this.getChartSection();
    this.getFetchEnumPosition();
    this.getFetchEnumSiteMesurment();
    this.getFetchEnumSource();
    this.getFetchEnumRhythm();
    this.getFetchEnumOxygenFlowRate();
    this.getFetchEnumVolume();
    this.getFetchEnumvitalCharacter();
    this.getFetchEnumOxygenSource();
  }

  // // getSupplierName(id: string) {
  //   return this.supplierNameData.find(x => x.id === id).displayName;
  // }

  // getdurationPeriodUOMName(id: string) {
  //   return this.durationPeriodUOMData.find(x => x.id === id).displayName;
  // }

  public getSupplierData() {
    const data = this.chartParameterDetailComponent.dataSource.data;
    console.log('tableComponent.dataSource.data - ', data);
    return data;
  }
  getParameterName() {
    this.sharedService.fetchOdataParameterName("", "id,name,displayName,parameterType").then((response: any) => {
      this.vitalSignParameterNameData = response.value;
      this.vitalSignParameterNameListComponent.setDataSource(response.value);
    });
  }
  getChartSection() {
    this.sharedService.fetchOdataChartSection("", "").then((response: any) => {
      this.vitalSignChartSectionData = response.value;
    });
  }

  // public addChartParameterDetailItem() {
  //   let SrNo = this.getSRNumber();

  //   let item = new ChartParameterDetailModel;

  //   item.id = undefined;
  //   item.srno = SrNo;
  //   // item.supplierCode = undefined;
  //   // item.leadTime = undefined;
  //   // item.durationPeriodUomCode = null;

  //   item.vitalSignParameterId = "";
  //   item.vitalSignChartSectionId = "";
  //   item.formulaItem = true;
  //   item.showPosition = true;
  //   item.positions = "";
  //   item.showMeasurementFrom = true;
  //   item.showSource = true;
  //   item.source = "";
  //   item.formula = "";
  //   item.showRhythm = undefined
  //   item.rhythm = undefined
  //   item.showVolume = undefined
  //   item.volume = undefined
  //   item.showCharacter = undefined
  //   item.character = undefined
  //   item.showOxygenSource = undefined
  //   item.oxygenSource = undefined
  //   item.showFlowRate = undefined
  //   item.oxygenFlowRate = undefined
  //   this.chartParameterDetailComponent.addItem(item);
  // }

  public showError(errors: ErrorResponse[]) {
    this.errors = errors;
  }

  public geterror(rowIndex: number, fieldName: String): string {
    if(this.errors && this.errors.length > 0) {
      var error = this.errors.find(x => x.field.indexOf('[' + rowIndex + '].' + fieldName) !== -1);
      if (error) return error.message;
    }
    return '';
  }

  getSRNumber() {
    let TableRecord = this.chartParameterDetailComponent.dataSource.data;
    let srno = 0;
    if(TableRecord.length > 0) {
      srno = Math.max.apply(Math, TableRecord.map(function (o) { return o.srno; }));
    }
    return srno + 1;
  }
  vitalSignParameterNameSelection(id) {
    this.itemVital.vitalSignParameterId = id;
    var Height = this.vitalSignParameterNameData.find(x => x.id == id);
    if (Height.name.toString().toLowerCase() == "height" || Height.name.toString().toLowerCase() == "weight") {
      this.itemVital.formula = "weight (kg) ÷ height^2 (m)";
      this.itemVital.formulaItem = true;
    } else {
      this.itemVital.formula = "";
      this.itemVital.formulaItem = false;
    }
  }


  vitalSignChartSection(id) {
    if (id == "")
      this.itemVital.vitalSignChartSectionId = undefined;
    else
      this.itemVital.vitalSignChartSectionId = id;
  }

  onFormulaItemChange(item) {
    // need to change status of checkbox
  }
  onShowPositionChange(item) {
    // need to change status of checkbox
  }
  onShowMeasurementFromChange(item) {
    // need to change status of checkbox
  }
  onShowSourceChange(item) {
    // need to change status of checkbox
  }


  OnCheckSelect(item, mName) {
    if(mName == "formulaItem") {
      this.itemVital.formulaItem = !this.itemVital.formulaItem;
      if(!this.itemVital.formulaItem) {
        this.itemVital.formula = "";

      }
    }
    else if(mName == "showPosition") {
      this.itemVital.showPosition = !this.itemVital.showPosition;
      if(!this.itemVital.showPosition) {
        this.itemVital.positions = undefined;
        this.itemVital.positionsName = undefined;
      }
    }
    else if(mName == "showMeasurementFrom") {
      this.itemVital.showMeasurementFrom = !this.itemVital.showMeasurementFrom;
      if(!this.itemVital.showMeasurementFrom) {
        this.itemVital.measurementSite = undefined;
        this.itemVital.measurementSiteName = undefined;
      }
    }
    else if(mName == "showRhythm") {
      this.itemVital.showRhythm = !this.itemVital.showRhythm;
      if(!this.itemVital.showRhythm) {
        this.itemVital.rhythm = undefined;
        this.itemVital.rhythmName = undefined;
      }
    }
    else if(mName == "showVolume") {
      this.itemVital.showVolume = !this.itemVital.showVolume;
      if(!this.itemVital.showVolume) {
        this.itemVital.volume = undefined;
        this.itemVital.volumeName = undefined;
      }
    }
    else if(mName == "showCharacter") {
      this.itemVital.showCharacter = !this.itemVital.showCharacter;
      if(!this.itemVital.showCharacter) {
        this.itemVital.character = undefined;
        this.itemVital.characterName = undefined;
      }
    }
    else if(mName == "showOxygenSource") {
      this.itemVital.showOxygenSource = !this.itemVital.showOxygenSource;
      if(!this.itemVital.showOxygenSource) {
        this.itemVital.oxygenSource = undefined;
        this.itemVital.oxygenSourceName = undefined;
      }
    }
    else if(mName == "showFlowRate") {
      this.itemVital.showFlowRate = !this.itemVital.showFlowRate;
      if(!this.itemVital.showFlowRate) {
        this.itemVital.oxygenFlowRate = undefined;
        this.itemVital.oxygenFlowRateName = undefined;
      }
    }
    else {
      this.itemVital.showSource = !this.itemVital.showSource;
      if(!this.itemVital.showSource) {
        this.itemVital.source = undefined;
        this.itemVital.sourceName = undefined;
      }
    }

    this.validateFormGroup();
  }

  getvitalSignChartSectionId(id: string) {
    return this.vitalSignChartSectionData.find(x => x.id === id).displayName;
  }
  getVitalSignParameterId(id: string) {
    return this.vitalSignParameterNameData.find(x => x.id === id).displayName;
  }

  getFetchEnumPosition() {
    this.vitalSignChartConfigurationService.fetch_Enum("VitalSignPosition").then((response: any) => {
      this.vitalSignPositionsnData = response;
    });
  }
  getFetchEnumSiteMesurment() {
    this.vitalSignChartConfigurationService.fetch_Enum("VitalSingMeasurementSite").then((response: any) => {
      this.vitalMeasurementSiteData = response;
    });
  }
  getFetchEnumSource() {
    this.vitalSignChartConfigurationService.fetch_Enum("VitalSignSource").then((response: any) => {
      this.vitalSourceData = response;
    });
  }
  getFetchEnumRhythm() {
    this.vitalSignChartConfigurationService.fetch_Enum("VitalSignRhythm").then((response: any) => {
      this.vitalRhythmData = response;
    });
  }
  getFetchEnumVolume() {
    this.vitalSignChartConfigurationService.fetch_Enum("VitalSignVolume").then((response: any) => {
      this.vitalVolumeData = response;
    });
  }
  getFetchEnumOxygenSource() {
    this.vitalSignChartConfigurationService.fetch_Enum("VitalSignOxygenSource").then((response: any) => {
      this.vitalOxygenSourceData = response;
    });
  }
  getFetchEnumOxygenFlowRate() {
    this.vitalSignChartConfigurationService.fetch_Enum("VitalSignFlowRate").then((response: any) => {
      this.vitalOxygenFlowRateData = response;
    });
  }
  getFetchEnumvitalCharacter() {
    this.vitalSignChartConfigurationService.fetch_Enum("VitalSigncharacter").then((response: any) => {
      this.vitalCharacterData = response;
    });
  }
  validattionsequenceNumber() {
    const found = this.item.find((x) => x.sequenceNumber == this.itemVital.sequenceNumber && x.iseditmode == false);
    if(found) {
      this.formGroup.controls['SequenceNumber'].setErrors({ CustomError: true });

    } else {
      this.formGroup.controls["SequenceNumber"].setErrors(null);
    }
    this.formGroup.updateValueAndValidity();
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    const saveButton = (event.srcElement.disabled === undefined) ? event.srcElement.parentElement : event.srcElement;
    button.setAttribute('disabled', true);
    try {
      this.submitted = true;
      this.formGroup.markAllAsTouched();
      this.validateFormGroup();
      this.validattionsequenceNumber();

      if(this.formGroup.invalid) {
        (button as HTMLElement).removeAttribute('disabled');
        (button as HTMLElement).removeAttribute('disabled');
      return;
      }
      if(this.IsEditMode) {
        // this.item[this.edititemIndex].positions = this.vitalSignPositionsnData.find((x) => x.id === this.itemDependent.relation).displayName;
        this.item[this.edititemIndex] = this.itemVital;
        if(this.itemVital.vitalSignChartSectionId != undefined && this.itemVital.vitalSignChartSectionId != "00000000-0000-0000-0000-000000000000") {
          this.item[this.edititemIndex].vitalSignChartSectionName = this.vitalSignChartSectionData.find((x) => x.id == this.itemVital.vitalSignChartSectionId).displayName;
        }
        else {
          this.item[this.edititemIndex].vitalSignChartSectionName = "";
        }
        if(this.itemVital.positions) {
          if (this.isJsonNot(this.item[this.edititemIndex].positions))
            this.item[this.edititemIndex].positions = JSON.stringify(this.itemVital.positions)
          this.item[this.edititemIndex].positionsName = JSON.parse(this.item[this.edititemIndex].positions).map((x) => x.displayName);
        }
        if(this.itemVital.measurementSite) {
          if (this.isJsonNot(this.item[this.edititemIndex].measurementSite))
            this.item[this.edititemIndex].measurementSite = JSON.stringify(this.itemVital.measurementSite)
          this.item[this.edititemIndex].measurementSiteName = JSON.parse(this.item[this.edititemIndex].measurementSite).map((x) => x.displayName);
        }
        if(this.itemVital.source) {
          if (this.isJsonNot(this.item[this.edititemIndex].source))
            this.item[this.edititemIndex].source = JSON.stringify(this.itemVital.source)
          this.item[this.edititemIndex].sourceName = JSON.parse(this.item[this.edititemIndex].source).map((x) => x.displayName);
        }
        if(this.itemVital.rhythm) {
          if (this.isJsonNot(this.item[this.edititemIndex].rhythm))
            this.item[this.edititemIndex].rhythm = JSON.stringify(this.itemVital.rhythm)
          this.item[this.edititemIndex].rhythmName = JSON.parse(this.item[this.edititemIndex].rhythm).map((x) => x.displayName);
        }
        if(this.itemVital.volume) {
          if (this.isJsonNot(this.item[this.edititemIndex].volume))
            this.item[this.edititemIndex].volume = JSON.stringify(this.itemVital.volume)
          this.item[this.edititemIndex].volumeName = JSON.parse(this.item[this.edititemIndex].volume).map((x) => x.displayName);
        }
        if(this.itemVital.character) {
          if (this.isJsonNot(this.item[this.edititemIndex].character))
            this.item[this.edititemIndex].character = JSON.stringify(this.itemVital.character)
          this.item[this.edititemIndex].characterName = JSON.parse(this.item[this.edititemIndex].character).map((x) => x.displayName);
        }
        if(this.itemVital.oxygenSource) {
          if (this.isJsonNot(this.item[this.edititemIndex].oxygenSource))
            this.item[this.edititemIndex].oxygenSource = JSON.stringify(this.itemVital.oxygenSource)
          this.item[this.edititemIndex].oxygenSourceName = JSON.parse(this.item[this.edititemIndex].oxygenSource).map((x) => x.displayName);
        }
        if(this.itemVital.oxygenFlowRate) {
          if (this.isJsonNot(this.item[this.edititemIndex].oxygenFlowRate))
            this.item[this.edititemIndex].oxygenFlowRate = JSON.stringify(this.itemVital.oxygenFlowRate)
          this.item[this.edititemIndex].oxygenFlowRateName = JSON.parse(this.item[this.edititemIndex].oxygenFlowRate).map((x) => x.displayName);
        }
        this.item[this.edititemIndex].iseditmode = false;
      } else {
        if (this.itemVital.positions)
          this.itemVital.positions = JSON.stringify(this.itemVital.positions);

        if (this.itemVital.measurementSite)
          this.itemVital.measurementSite = JSON.stringify(this.itemVital.measurementSite);

        if (this.itemVital.source)
          this.itemVital.source = JSON.stringify(this.itemVital.source);

        if (this.itemVital.rhythm)
          this.itemVital.rhythm = JSON.stringify(this.itemVital.rhythm);

        if (this.itemVital.volume)
          this.itemVital.volume = JSON.stringify(this.itemVital.volume);

        if (this.itemVital.character)
          this.itemVital.character = JSON.stringify(this.itemVital.character);

        if (this.itemVital.oxygenSource)
          this.itemVital.oxygenSource = JSON.stringify(this.itemVital.oxygenSource);

        if (this.itemVital.oxygenFlowRate)
          this.itemVital.oxygenFlowRate = JSON.stringify(this.itemVital.oxygenFlowRate);

        this.item.push(this.itemVital);
        this.onNewRowVitalSignChartAdd.emit(this.itemVital);
      }
      this.IsEditMode = false;

      this.itemVital = new ChartParameterDetailModel();
      this.itemVital.formulaItem = true;
      this.modalService.dismissAll();
    }
    catch(error) {
      (button as HTMLElement).removeAttribute('disabled');
    }
  }
  //For json object or not
  isJsonNot(str) {
    try {
      JSON.stringify(str);
    } catch(e) {
      return false;
    }
    return true;
  }
  //For validation set
  validateFormGroup() {
    if (this.itemVital.showPosition && (this.itemVital.positions == undefined || this.itemVital.positions.length == 0))
      this.formGroup.controls["Positions"].setErrors({ 'required': true });
    else
      this.formGroup.controls["Positions"].setErrors(null);
    if (this.itemVital.showMeasurementFrom && (this.itemVital.measurementSite == undefined || this.itemVital.measurementSite.length == 0))
      this.formGroup.controls["MeasurementSite"].setErrors({ 'required': true });
    else
      this.formGroup.controls["MeasurementSite"].setErrors(null);
    if (this.itemVital.showSource && (this.itemVital.source == undefined || this.itemVital.source.length == 0))
      this.formGroup.controls["Source"].setErrors({ 'required': true });
    else
      this.formGroup.controls["Source"].setErrors(null);
    // if (this.itemVital.formulaItem && (this.itemVital.formula == "" || this.itemVital.formula == undefined))
    //   this.formGroup.controls["VitalFormula"].setErrors({ 'required': true });
    // else
    //   this.formGroup.controls["VitalFormula"].setErrors(null);
    if (this.itemVital.showRhythm && (this.itemVital.rhythm == "" || this.itemVital.rhythm == undefined))
      this.formGroup.controls["Rhythm"].setErrors({ 'required': true });
    else
      this.formGroup.controls["Rhythm"].setErrors(null);
    if (this.itemVital.showVolume && (this.itemVital.volume == "" || this.itemVital.volume == undefined))
      this.formGroup.controls["Volume"].setErrors({ 'required': true });
    else
      this.formGroup.controls["Volume"].setErrors(null);
    if (this.itemVital.showOxygenSource && (this.itemVital.oxygenSource == "" || this.itemVital.oxygenSource == undefined))
      this.formGroup.controls["OxygenSource"].setErrors({ 'required': true });
    else
      this.formGroup.controls["OxygenSource"].setErrors(null);
    if (this.itemVital.showFlowRate && (this.itemVital.oxygenFlowRate == "" || this.itemVital.oxygenFlowRate == undefined))
      this.formGroup.controls["OxygenFlowRate"].setErrors({ 'required': true });
    else
      this.formGroup.controls["OxygenFlowRate"].setErrors(null);
    if (this.itemVital.showCharacter && (this.itemVital.character == "" || this.itemVital.character == undefined))
      this.formGroup.controls["Character"].setErrors({ 'required': true });
    else
      this.formGroup.controls["Character"].setErrors(null);
    this.formGroup.updateValueAndValidity();
  }

  get f() {
    return this.formGroup.controls;
  }
  setClass(fname) {
    if (this.formGroup.controls[fname].status.toLowerCase() === "invalid" && this.submitted == true) {
      return 'invalidField';
    }
    else {
      return 'validField'
    }
  }
  onTextValueChange(field) {
    this.itemVital[field.text] = field.value;
  }

  FormulaShowingBlank() {
  }
}
