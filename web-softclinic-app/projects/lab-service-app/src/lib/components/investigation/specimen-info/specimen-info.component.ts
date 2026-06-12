import { Component, OnInit, Input, Output, ViewChild, EventEmitter } from '@angular/core';
import { SpecimenInfoModel } from '../../../models/specimen-info-model';
import { InvestigationModel } from '../../../models/investigation-model';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { InvestigationService } from '../../../services/investigation-service';
import { CommonDropdownModel, ResourceTranslationService, InlineEditableTableComponent, FormValidationService, MatSelectComponent, CommonMethod } from 'pck-general-components';
import { SpecimenSubSampleModel } from '../../../models/specimen-sub-sample-model';
import { ErrorResponse } from 'pck-api';
import { ContainerTypeService } from '../../../services/container-type-service';
import { SpecimenService } from '../../../services/specimen-service';
import { SharedService } from '../../../services/shared.service';

@Component({
  selector: 'lab-specimen-info',
  templateUrl: './specimen-info.component.html',
  styleUrls: ['./specimen-info.component.scss']
})
export class SpecimenInfoComponent implements OnInit {
  @ViewChild('containerTypeDDL', { static: false })
  public containerTypeDDLComponent: MatSelectComponent;
  @ViewChild('SampleTypeDDL', { static: false })
  public SampleTypeDDLComponent: MatSelectComponent;
  @ViewChild('VolumeUomDataDDL', { static: false })
  public VolumeUomDataDDLComponent: MatSelectComponent;
  @ViewChild('MinimumVolumeUomDDL', { static: false })
  public MinimumVolumeUomDDLComponent: MatSelectComponent;
  @ViewChild('SubSample', { static: true })
  public SubSample: InlineEditableTableComponent;
  submitted: boolean;
  public showSubSample: boolean = false;
  public errors: ErrorResponse[] = [];
  data: SpecimenSubSampleModel[] = [];
  @Input() mainitem: InvestigationModel;
  @Input() item: SpecimenInfoModel[];
  itemspecimen: SpecimenInfoModel = new SpecimenInfoModel();
  @Output()
  onNewRowAdd = new EventEmitter<any>();
  @ViewChild('specimenInfoTable', { static: true })
  //specimenInfoformGroup: FormGroup;
  //MinimumVolumeUomData: any = [];
  //containerTypeData: any = [];
  isDisabled: boolean = true;
  subContainerTypeData: any = [];
  SampleTypeData: any = [];
  VolumeUomData: any = [];
  InvestigationData: CommonDropdownModel[] = [];
  IsEditMode: boolean;
  edititemIndex: number = 0;
  //modalReference: NgbModalRef;
  @Output() onClose = new EventEmitter<any>();

  volumerequireddisabled: boolean = true;
  minimumVolumedisabled: boolean = true;
  constructor(private modalService: NgbModal,
    private investigationService: InvestigationService,
    public translationService: ResourceTranslationService,
    private containerTypeService: ContainerTypeService,
    private specimenService: SpecimenService,
    private sharedService: SharedService,
    private formValidationService: FormValidationService,
    public common: CommonMethod) { }

  specimenInfoformGroup = new FormGroup({
    ContainerType: new FormControl(null),
    VolumeRequired: new FormControl(null, [Validators.min(0)]),
    Uom: new FormControl(null),
    MinimumVolume: new FormControl(null, [Validators.min(0)]),
    MinimumVolumeUom: new FormControl(null),
    SampleType: new FormControl(null),
  })
  formGroup = new FormGroup({
    containerType: new FormControl(null),
    volumeRequired: new FormControl(null),
    volumeUom: new FormControl(null),
    sampleType: new FormControl(null),
  });

  get f() {
    return this.specimenInfoformGroup.controls;
  }
  ngOnInit() {
    this.sharedService.getPreparationTimeUOMList("uomTypeId eq 'INVENTORYUOM'", "").then((response: any) => {
      //this.MinimumVolumeUomData = response.value;
      this.VolumeUomData = response.value;
      this.MinimumVolumeUomDDLComponent.setDataSource(response.value);
      this.VolumeUomDataDDLComponent.setDataSource(response.value);
    });


    // this.sharedService.getPreparationTimeUOMList("", "").then((response: any) => {
    //   this.VolumeUomData = response.value;
    //   this.MinimumVolumeUomDDLComponent.setDataSource(response.value);
    //   this.VolumeUomDataDDLComponent.setDataSource(response.value);
    // });


    this.containerTypeService.fetchOdata("", "").then((response: any) => {
      //this.containerTypeData = response.value;
      this.subContainerTypeData = response.value;
      this.containerTypeDDLComponent.setDataSource(response.value);
    })
    this.specimenService.fetchOdata("", "").then((response: any) => {
      this.SampleTypeData = response.value;
      this.SampleTypeDDLComponent.setDataSource(response.value);
    })
    // this.specimenInfoformGroup = new FormGroup({
    //   ContainerType: new FormControl("", Validators.required),
    //   VolumeRequired: new FormControl("", Validators.required),
    //   Uom: new FormControl("", Validators.required),
    //   MinimumVolume: new FormControl("", Validators.required),
    //   MinimumVolumeUom: new FormControl("", Validators.required),
    //   SampleType: new FormControl("", Validators.required),
    // });


    if (this.item.find(x => x.iseditmode == true)) {
      this.itemspecimen = this.item.find(x => x.iseditmode == true);
      this.IsEditMode = true;
      this.edititemIndex = this.item.findIndex(x => x.iseditmode == true);
      this.data = this.itemspecimen.investigationSubSpecimenSamples;
    }

    this.bindcompo();

    if(this.itemspecimen.iseditmode == true && this.itemspecimen.investigationSubSpecimenSamples.length > 0) {
      this.itemspecimen.subSamples = false;
    }
    else {
      this.itemspecimen.subSamples = true;
    }
    this.onAnySubSampleChange(this.itemspecimen);
  }

  additemcontact() {
    //// this.submitted = true;
    //// this.specimenInfoformGroup.markAllAsTouched();

    // Below If Block is commented after dicussion with Sunil Sir which is part of New Lab Flow Implementation
    // if (this.SubSample.isEditMode()) {
    //   if(this.itemspecimen.subSamples == true && this.itemspecimen.investigationSubSpecimenSamples.length <= 0) {
    //     this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.childresponse"));
    //     return 'Please fill the inline data';
    //   }
    // }

    //// if(this.specimenInfoformGroup.invalid) {
    ////   return;
    //// }
    this.submitted = false;
    if(this.IsEditMode) {
      this.itemspecimen.sampleTypeName = this.SampleTypeData.filter(x => x.id == this.itemspecimen.sampleType)[0].displayName
      this.itemspecimen.containerTypeName = this.subContainerTypeData.filter(x => x.id == this.itemspecimen.containerType)[0].displayName
      this.itemspecimen.volumeUomName = this.VolumeUomData.filter(x => x.id == this.itemspecimen.volumeUom)[0].displayName
      this.itemspecimen.minimumVolumeUomName = this.VolumeUomData.filter(x => x.id == this.itemspecimen.minimumVolumeUom)[0].displayName
      this.item[this.edititemIndex] = this.itemspecimen;
      this.item[this.edititemIndex].iseditmode = false;
    } else {

      // Below Block is commented after dicussion with Sunil Sir which is part of New Lab Flow Implementation
      // this.itemspecimen.investigationSubSpecimenSamples = this.getData();
      if(this.itemspecimen.subSamples == true && this.itemspecimen.investigationSubSpecimenSamples.length <= 0) {
        this.formValidationService.showFailerToast(
          "Please add subsample !"
        );
        return;
      }
      this.onNewRowAdd.emit(this.itemspecimen);
      this.item.push(this.itemspecimen);
    }

    // Below Block is commented after dicussion with Sunil Sir which is part of New Lab Flow Implementation
    // this.itemspecimen.investigationSubSpecimenSamples = this.getData();
    this.IsEditMode = false;
    this.itemspecimen = new SpecimenInfoModel();
    //this.modalService.dismissAll();
    //this.modalReference.close();
    this.submitted = false;
  }
  onsampleTypeSelection(id) {
    this.itemspecimen.sampleType = id;
    if(id) {
      this.isDisabled = true;
      this.itemspecimen.subSamples = false;
    }
    else {
      this.isDisabled = false;
      this.showSubSample = false;
      this.itemspecimen.subSamples = false;
    }
  }
  onVolumeUomSelection(id) {
    this.itemspecimen.volumeUom = id;
  }
  onMinimumVolumeUomSelection(id) {
    this.itemspecimen.minimumVolumeUom = id;
  }
  oncontainerTypeSelection(id) {
    this.itemspecimen.containerType = id;
  }
  public bindcompo() {
    this.SubSample.bind(() =>
      new Promise((resolve, reject) => {
        var sortedData = this.data.sort((n1, n2) => {
          if(n1.srNo > n2.srNo) {
            return 1;
          }
          if(n1.srNo < n2.srNo) {
            return -1;
          }
          return 0;
        });
        resolve(sortedData);
      })
    );
    this.showSubSample = false;
    this.SubSample.validateRow = ((row: SpecimenSubSampleModel) => {
      var existingType = this.SubSample.dataSource.data.filter((x) => x.containerType === row.containerType && x.volumeRequired === row.volumeRequired
        && x.volumeUom === row.volumeUom && x.sampleType === row.sampleType);

      if(existingType.length > 1) {
        return 'Selected response already added.';
      }
      return;
    });

    this.SubSample.refresh();
  }

  getSampleType(id: string) {
    if (this.SampleTypeData == undefined || this.SampleTypeData == null || this.SampleTypeData.length <= 0) { return ""; }
    return this.SampleTypeData.find(x => x.id === id) ? this.SampleTypeData.find(x => x.id === id).displayName : "";
  }

  getContainerType(id: string) {
    return this.subContainerTypeData.find(x => x.id === id).displayName;
  }
  getUom(id: string) {
    if (this.VolumeUomData == undefined || this.VolumeUomData == null || this.VolumeUomData.length <= 0) { return ""; }
    return this.VolumeUomData.find(x => x.id === id) ? this.VolumeUomData.find(x => x.id === id).displayName : "";
  }

  public getData() {
    return this.SubSample.dataSource.data;
  }
  public additem() {
    let item1 = new SpecimenSubSampleModel();
    item1.containerType = undefined;
    item1.volumeRequired = null;
    item1.volumeUom = undefined;
    item1.sampleType = undefined;
    this.SubSample.addItem(item1);
  }

  onAnySubSampleChange(itemspecimen) {
    this.itemspecimen.subSamples = !itemspecimen.subSamples;
    //console.log(this.itemspecimen.subSamples);
    this.showSubSample = this.itemspecimen.subSamples;
    //console.log(this.showSubSample);
  }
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

  save(event: any) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');

    var volumeReq = this.itemspecimen.volumeRequired;
    var minVolume = this.itemspecimen.minimumVolume;
    var condition1 = true;
    var condition2 = true;


    if(this.itemspecimen.containerType || this.itemspecimen.sampleType || this.itemspecimen.minimumVolume || this.itemspecimen.minimumVolumeUom || this.itemspecimen.volumeRequired || this.itemspecimen.volumeUom) {
      if(volumeReq !== null && volumeReq !== undefined) {
        if(this.itemspecimen.volumeUom === '' || this.itemspecimen.volumeUom === undefined) {
          //this.itemspecimen.volumeRequired = null;
          var condition1 = false;
        }
        else {
          var condition1 = true;
        }
      }
      if(minVolume !== null && minVolume !== undefined) {
        if(this.itemspecimen.minimumVolumeUom === '' || this.itemspecimen.minimumVolumeUom === undefined) {
          //this.itemspecimen.minimumVolume = null;
          var condition2 = false;
        }
        else {
          var condition2 = true;
        }
      }



      if(condition1 === true && condition2 === true) {
        this.onClose.emit();
        this.additemcontact();
      }
      else {
        //this.onClose.emit();
        this.specimenInfoformGroup.markAllAsTouched();
        this.submitted = false;
      }

    }
    else {
      //this.modalService.dismissAll();
      this.onClose.emit();
    }


  }

  onBackClick() {
    if(this.IsEditMode) {
      this.item[this.edititemIndex].iseditmode = false;
      this.IsEditMode = false;
    }
    //alert(1);
    //this.modalService.dismissAll();
    this.onClose.emit();
  }

  onTextValueChange(field) {
    this.itemspecimen[field.text] = field.value;
    //console.log(field);
    if(field.text == "volumeRequired") {
      if(field.value !== '') {
        this.volumerequireddisabled = false;
      }
      else {

        this.itemspecimen.volumeUom = null;
        this.volumerequireddisabled = true;
      }
      //this.volumerequireddisabled = false;

    }
    else if(field.text == "minimumVolume") {
      if(field.value !== '') {
        this.minimumVolumedisabled = false;
      }
      else {
        this.itemspecimen.minimumVolumeUom = null;
        this.minimumVolumedisabled = true;
      }
      //this.minimumVolumedisabled = false;
    }
  }
}
