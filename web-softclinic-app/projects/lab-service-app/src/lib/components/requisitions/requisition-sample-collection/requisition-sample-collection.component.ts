import { AfterViewInit, Component, EventEmitter, HostListener, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { FormGroup, FormControl, FormBuilder, Validators, FormControlName } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonDropdownModel, CommonMethod, FormValidationService, InlineEditableTableComponent, MaskDateInputComponent, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { OrderdetailModal, RequisitionsModel, RequisitionSpeciment, ResultEnryModel, sendToDetail } from '../../../models/requisitions-model';
import { InvestigationService } from '../../../services/investigation-service';
import { SharedService } from '../../../services/shared.service';
import { SpecimenService } from '../../../services/specimen-service';
import { RequisitionsEntryService } from '../../../services/requisitions-entry-service';
import { LocationService } from 'common-service-app';
import { RejectedResponse } from 'pck-api';

import { ContainerTypeService } from '../../../services/container-type-service';
import momentImported from 'moment';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';

const moment = momentImported;
@Component({
  selector: 'lab-requisition-sample-collection',
  templateUrl: './requisition-sample-collection.component.html',
  styleUrls: ['./requisition-sample-collection.component.css']
})
export class RequisitionSampleCollectionComponent implements OnInit, OnChanges, AfterViewInit {
  @ViewChild('dateControlSampleCollection', { static: false }) public dateControlSampleCollection: MaskDateInputComponent;

  @ViewChild('Speciment', { static: true })
  public Speciment: InlineEditableTableComponent;

  @ViewChild('InvestigationTable', { static: true })
  public InvestigationTable: InlineEditableTableComponent;

  @ViewChild('collectionModeComponent', { static: false })
  public collectionModeComponent: MatSelectComponent;

  @ViewChild('collectionCenterComponent', { static: false })
  public collectionCenterComponent: MatSelectComponent;

  @ViewChild('collectedByComponent', { static: false })
  public collectedByComponent: MatSelectComponent;

  @ViewChild('sendByComponent', { static: false })
  public sendByComponent: MatSelectComponent;

  sampleCollectionItem: RequisitionsModel = new RequisitionsModel();

  @Output() closeModal = new EventEmitter<any>();

  @Input() item: RequisitionsModel;
  @Input() routeid: string;
  @Input() samplePatientid: string;
  @Input() submitted: boolean;
  @Input() Spec: RequisitionSpeciment[] = [];


  oneditDisabled: boolean = true;
  hideSave: boolean = false;
  externalcheck: boolean = true;
  isEdit: boolean = false;
  externalLab: boolean = false;
  extlab: boolean = false;
  sendtodatecheck: boolean = false;
  islabConfigBasic: boolean = true;


  filtervalue: string;
  text: string = "requisitions";
  requisitioninvestigation: string;
  sendto: string;
  sendby: string;
  CollectionHome: number;
  CollectionCentre: number;
  CollectionBed: number;
  CollectionLab: number;
  userName: string;
  Employees: any;
  rowId: any;
  employeeId: string;


  investigationList: any;
  sampleCollectionInvestigationList: any;
  investigationResultList: any;

  uomData: any = [];
  data: ResultEnryModel[] = [];
  specimenList: any = [];
  CodedDataList: CommonDropdownModel[] = [];
  filteredCodedDataList: any;
  SpecimenSampleData: CommonDropdownModel[] = [];
  containerTypeData: CommonDropdownModel[] = [];
  locationDataList: CommonDropdownModel[] = [];
  BedDataList: CommonDropdownModel[] = [];
  //Employees: CommonDropdownModel[] = [];
  SendToData: CommonDropdownModel[] = [];
  SendByData: CommonDropdownModel[] = [];
  InvestigationData: CommonDropdownModel[] = [];
  childInvestigationData: CommonDropdownModel[] = [];
  ExternalLabs: CommonDropdownModel[] = [];
  modalReference: NgbModalRef;
  tooltip: string = "";
  profileData: any;


  fGroup = new FormGroup({
    externalLaboratory: new FormControl(null),
    specimenDescription: new FormControl(null),
    CollectionDate: new FormControl(null),
    CollectionTime: new FormControl(null),
    orderId: new FormControl(null),
    collectedBy: new FormControl("", Validators.required),
    SampleCollectionHome: new FormControl(null),
    collectionMode: new FormControl('', Validators.required),
    collectionCenter: new FormControl(null),
    sendTo: new FormControl(null),
    sendBy: new FormControl(null),
    sendDate: new FormControl(null),
    sendTime: new FormControl(null)
  });
  collectionModeData: any;
  selectedmode: any;
  isHome: boolean = false;

  public resolveDataCnt: number = 0;
  public totalInvestigation: number = 0;
  VolumeUomData: any = [];
  ServiceTypeData: CommonDropdownModel[] = [];
  specimenSempleName: string = '';
  parameterData: any;


  constructor(public common: CommonMethod,
    private RequisitionsEntryService: RequisitionsEntryService,
    public translationService: ResourceTranslationService,
    public sanitizer: DomSanitizer,
    private sharedservice: SharedService,
    private investigationService: InvestigationService,
    public specimenService: SpecimenService,
    public containerTypeService: ContainerTypeService,
    private _fb: FormBuilder,
    private locationService: LocationService,
    private formValidationService: FormValidationService,
    private requisitionsEntryService: RequisitionsEntryService,
    public ngbModal: NgbModal) { }

  ngOnInit(): void {
    let labConf = this.common.getTokenValue("LabConf");
    this.islabConfigBasic = labConf && labConf == 'BASIC';
    // if(labConf && labConf == 'BASIC') {
    //   this.islabConfigBasic = true;
    // }
    // else {
    //   this.islabConfigBasic = response.sampleCollectionType && response.sampleCollectionType === 'BASIC';
    // }


    var _time = new Date();
    //this.sampleCollectionItem.sampleCollectionDate = moment();
    this.sampleCollectionItem.sampleCollectionDate = new Date();
    this.requisitionsEntryService.fetch_Enum_From_LABService("CollectionType").then((response) => {
      this.collectionModeData = response;
      setTimeout(() => this.syncSelectControlsFromModel(), 0);
    });
    this.item.printSpecimen = true;
    this.item.externalLabSpecimen = false;

    this.requisitioninvestigation = this.translationService.translate("Requisitions.RequisitionInvestigation");
    this.sendto = this.translationService.translate("Requisitions.SendTo");
    this.sendby = this.translationService.translate("Requisitions.SendBy");

    var id = this.routeid;
    var patientId = this.samplePatientid;
    this.CollectionHome = 0;
    this.CollectionCentre = 0;
    this.CollectionBed = 0;
    this.CollectionLab = 1;

    // this.sharedservice.geaccoutingList("LABORATORYTECHNICIAN").then((response: any) => {
    //   this.Employees = response;
    // });

    this.RequisitionsEntryService.getExternalLaboratory().then((response: any) => {
      this.ExternalLabs = response;
    });

    if (id) {
      if (this.item.requisitionorderEntryDtl.filter(x => x.profileId != '00000000-0000-0000-0000-000000000000')?.length > 0) {
        var profileId = new Set(this.item.requisitionorderEntryDtl.map(x => x.profileId));
        var ids = Array.from(profileId);
        this.sharedservice.getAllInvestigationListDistinct(ids).then((res) => {
          this.profileData = res;
        })
      }
      this.GetPatientDetail(patientId);
      this.sharedservice.getPreparationTimeUOMList("uomTypeId eq 'INVENTORYUOM'", "").then((response: any) => {
        this.uomData = response.value;
      });
      this.specimenService.fetchOdata("", "").then((response: any) => {
        this.SpecimenSampleData = response.value;
      });
      this.locationService.fetchOdata("locationtypeid eq 'LABORETORY'", "").then((response: any) => {
        this.SendToData = response.value;
      });
      this.sharedservice.employeemasterodata("", "").then((response: any) => {
        this.SendByData = response.value;
      });
      // this.EmployeeService.fetchOdata("employee", "").then((response: any) => {
      //   this.SendByData = response;
      // });
      this.sharedservice.getInvestigationTypeList("InvestigationResultType eq 'CODEDELEMENT'", "").then((response: any) => {
        response.value.forEach(element => {
          element.displayName = element.name;
        });
        this.CodedDataList = response.value;
      });

      this.sharedservice.getDurationUOMList("uomTypeId eq 'LABORATORYUOM'", "").then((response: any) => {
        response.value.forEach(element => {
          element.displayName = element.name;
        });
        this.VolumeUomData = response.value;
        console.log(this.VolumeUomData);
      });

      this.bindcompo();

      this.sharedservice.geTechList().then((response: any) => {
        this.Employees = response;
        if (this.Employees && this.Employees.length > 0)
          this.employeeId = this.common.getTokenValue("employeeId");
        if (this.employeeId && this.employeeId != "00000000-0000-0000-0000-000000000000") {
          var collectedBy = this.Employees.filter(x => x.id === this.employeeId);
          if (this.sampleCollectionItem.collectedBy == "00000000-0000-0000-0000-000000000000" && collectedBy.length > 0)
            this.sampleCollectionItem.collectedBy = collectedBy[0].id;
        }
        this.syncSelectControlsFromModel();
      });

      this.externalcheck = this.item.externalLabSpecimen;
      this.userName = this.common.getTokenValue("idp");
      // this.item.collectedBy = this.userName;
    }


    if (this.item.externalLabSpecimen) {
      this.externalLab = false;
    } else {
      this.externalLab = true;
    }

    // After async enum/master loads, ensure reactive controls + gc-mat-select are in sync.
    setTimeout(() => this.syncSelectControlsFromModel(), 0);
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.syncSelectControlsFromModel(), 0);
  }

  get sampleCollectionFormGroup() {
    return this.fGroup.controls;
  }
  private BindSampleCollectionMasterData(invIds): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getAllInvestigationListDistinct(invIds),
        this.containerTypeService.fetchOdata("", "")
      ]).then(function (response: any) {
        current.sampleCollectionInvestigationList = response[0];
        current.containerTypeData = response[1].value;
        resolve();
      });
    });
  }

  public bindcompo() {
    this.InvestigationTable.bind(() =>
      new Promise((resolve, reject) => {
        this.data = [];
        // this.item.requisitionorderEntryDtl = this.item.requisitionorderEntryDtl.sort((a, b) => a.srNo - b.srNo)
        var investigationIds = this.item.requisitionorderEntryDtl.map(x => x.investigationId);

        this.BindMasterData(investigationIds, this.item.id)
          .then(() => {
            //this.oldData = this.investigationResultList;
            this.totalInvestigation = this.item.requisitionorderEntryDtl.length;
            console.log(this.item.requisitionorderEntryDtl)
            this.item.requisitionorderEntryDtl.sort((a, b) => a.srNo - b.srNo)
            console.log(this.item.requisitionorderEntryDtl)
            this.item.requisitionorderEntryDtl.forEach((element: OrderdetailModal, index) => {
              var resultEntry = new ResultEnryModel()
              var srno = index + 1;
              resultEntry.sampleNumber = this.item.sampleNumber;
              //console.log(this.investigationList);
              //const inv = this.investigationList.find((x) => x.id === element.investigationId);
              console.log(this.investigationList)
              const inv = this.investigationList[index];
              console.log(this.investigationList[index])
              if (inv) {
                if (this.investigationResultList && this.investigationResultList.length > 0 && (this.islabConfigBasic || this.item.requisitionorderEntryDtl.every(x => x.code != undefined && x.code != null && x.code != ''))) {
                  /*--- on saved requisition then this condition will work ----- */
                  this.investigationResultList.sort((a, b) => a.srNo - b.srNo);
                  this.isEdit = true;
                  if (inv.investigationHierarchies.length > 0) {
                    /*----------- when investigation is profile ----- */
                    this.investigationResultList.sort((a, b) => a.sequence - b.sequence);
                    var parameterIds = this.investigationResultList.map(k => k.parameterId);
                    var profileIdIds = this.investigationResultList.map(k => k.profileId);
                    var investigationIdIds = this.investigationResultList.map(k => k.investigationId);
                    var invIds = [];
                    invIds.push(parameterIds);
                    invIds.push(profileIdIds);
                    invIds.push(investigationIdIds);
                    this.investigationResultList.forEach(elementProfile => {
                      if (inv.investigationHierarchies.some(e => e.childInvestigation === elementProfile.investigationId && elementProfile.profileId != "00000000-0000-0000-0000-000000000000")) {
                        var resultEntryProfile = new ResultEnryModel()
                        resultEntryProfile.packageId = elementProfile.packageId;
                        resultEntryProfile.parameterId = elementProfile.parameterId;
                        resultEntryProfile.sampleNumber = this.item.sampleNumber;
                        if (this.InvestigationData) {
                          //var _invParameter = this.InvestigationData.find(x => x.id === elementProfile.parameterId); 
                          //resultEntryProfile.parameterName = _invParameter ? _invParameter.name : "";                                                   
                          if (elementProfile.parameterId != '00000000-0000-0000-0000-000000000000') {
                            resultEntryProfile.parameterName = elementProfile.investigation.displayName;
                          }
                          if (elementProfile.profileId != '00000000-0000-0000-0000-000000000000') {
                            //var _invprofile = this.InvestigationData.find(x => x.id === elementProfile.profileId);                          
                            //resultEntryProfile.profileName = _invprofile ? _invprofile.name : "";                          
                            resultEntryProfile.profileName = inv.displayName;
                          }
                          var _inv = inv.investigationHierarchies.find(x => x.childInvestigation === elementProfile.investigationId);
                          resultEntryProfile.investigationName = _inv ? _inv.investigation.displayName : "";
                          resultEntryProfile.investigationId = elementProfile.investigationId;
                        }
                        if (this.uomData.length > 0) {
                          resultEntryProfile.uom = elementProfile.uom;
                          var uomName = this.uomData.find(x => x.id === elementProfile.uom);
                          resultEntryProfile.uomName = uomName ? uomName.name : "";
                          //resultEntryProfile.uomName = this.VolumeUomData.filter(uomName)[0].displayName;
                          resultEntryProfile.filteredUOMDataList = this.VolumeUomData;
                        }

                        resultEntryProfile.specimen = elementProfile.specimen;
                        resultEntryProfile.profileId = elementProfile.profileId;
                        resultEntryProfile.id = elementProfile.id;
                        resultEntryProfile.result = elementProfile.result;
                        resultEntryProfile.entryRemarks = elementProfile.entryRemarks;
                        resultEntryProfile.entered = elementProfile.entered;
                        resultEntryProfile.certified = elementProfile.certified;
                        resultEntryProfile.dbcertified = elementProfile.certified;
                        if (inv.derivedResults.derivedResultList.length > 0) {
                          resultEntryProfile.derivedFormula = true;
                        }
                        resultEntryProfile.derivedFormulaID = elementProfile.investigationId;
                        console.log('vvv111');
                        resultEntryProfile.requisitionentryId = this.item.id;
                        if (elementProfile.investigation != null) {
                          if (elementProfile.investigation.resultEntryConfigurationDetail) {
                            resultEntryProfile.resultEntryConfigurationDetail = elementProfile.investigation.resultEntryConfigurationDetail;
                            resultEntryProfile.resultType = elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                            if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                              this.filteredCodedDataList = elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));

                              resultEntryProfile.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                              resultEntryProfile.isDDl = true
                              resultEntryProfile.isText = false;
                            }
                            else if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'TEXT') {
                              resultEntryProfile.isDDl = false
                              resultEntryProfile.isText = true;
                              resultEntryProfile.type = 'text';
                            }
                            else {
                              resultEntryProfile.isDDl = false
                              resultEntryProfile.isText = false;
                              resultEntryProfile.type = 'number';
                            }
                          }
                          else {
                            resultEntryProfile.isDDl = false;
                            resultEntryProfile.isText = false;
                          }
                        }

                        resultEntryProfile.srNo = elementProfile.srNo;
                        resultEntryProfile.priority = this.item.quickReport;
                        if (this.item.quickReport)
                          resultEntryProfile.displaypriority = "E";
                        else
                          resultEntryProfile.displaypriority = "R";
                        resultEntryProfile.orderdate = this.item.createdAt;
                        resultEntryProfile.referredBy = this.item.doctorName;
                        this.data.push(resultEntryProfile);
                      }
                    })
                    // this.resolveDataCnt = this.resolveDataCnt + 1;
                    // if(this.resolveDataCnt >= this.totalInvestigation) {
                    //   resolve(this.data);
                    //   this.disable();
                    // }

                  }
                  else {
                    /*---- when investigation is no profile when it may be direct or with paramter ---- */
                    if (this.investigationResultList && this.investigationResultList.length > 0) {
                      this.investigationResultList.sort((a, b) => a.srNo - b.srNo);
                      var parameterIds = this.investigationResultList.map(k => k.parameterId);
                      var profileIdIds = this.investigationResultList.map(k => k.profileId);
                      var investigationIdIds = this.investigationResultList.map(k => k.investigationId);
                      var invIds = [];
                      invIds.push(parameterIds);
                      invIds.push(profileIdIds);
                      invIds.push(investigationIdIds);
                      this.investigationResultList.forEach(elementProfile => {
                        /*-------- This loop will give you all investigation with direct and paramters and profile names ---- */
                        var resultEntryProfile = new ResultEnryModel()
                        resultEntryProfile.sampleNumber = this.item.sampleNumber;
                        if (inv.id === elementProfile.investigationId) {
                          if (elementProfile.parameterId != '00000000-0000-0000-0000-000000000000') {
                            resultEntryProfile.parameterName = elementProfile.investigation.displayName;
                          }

                          if (elementProfile.profileId != '00000000-0000-0000-0000-000000000000') {
                            resultEntryProfile.profileName = elementProfile.investigation.displayName;
                          }
                          // if(elementProfile.investigation != null) {
                          //   resultEntryProfile.investigationName = elementProfile.investigation.displayName;
                          // }

                          if (inv.id === elementProfile.investigationId) {
                            resultEntryProfile.investigationName = inv.displayName;
                          }

                          resultEntryProfile.investigationId = elementProfile.investigationId;
                          if (this.uomData.length > 0) {
                            resultEntryProfile.uom = elementProfile.uom;
                            var uomName = this.uomData.find(x => x.id === elementProfile.uom);
                            resultEntryProfile.uomName = uomName ? uomName.name : "";

                            // resultEntryProfile.uomName = this.VolumeUomData.filter(uomName)[0].displayName;
                            resultEntryProfile.filteredUOMDataList = this.VolumeUomData;

                          }
                          resultEntryProfile.specimen = elementProfile.specimen;
                          resultEntryProfile.parameterId = elementProfile.parameterId;
                          resultEntryProfile.profileId = elementProfile.profileId;
                          resultEntryProfile.packageId = elementProfile.packageId;
                          resultEntryProfile.id = elementProfile.id;
                          resultEntryProfile.investigationId = elementProfile.investigationId;
                          resultEntryProfile.result = elementProfile.result;
                          resultEntryProfile.entryRemarks = elementProfile.entryRemarks;
                          resultEntryProfile.entered = elementProfile.entered;
                          resultEntryProfile.certified = elementProfile.certified;
                          resultEntryProfile.dbcertified = elementProfile.certified;
                          if (inv.derivedResults.derivedResultList.length > 0) {
                            resultEntryProfile.derivedFormula = true;
                          }
                          resultEntryProfile.derivedFormulaID = elementProfile.investigationId;
                          console.log('2222');
                          resultEntryProfile.requisitionentryId = this.item.id;
                          if (elementProfile.investigation != null) {
                            if (elementProfile.investigation.resultEntryConfigurationDetail) {
                              resultEntryProfile.resultEntryConfigurationDetail = elementProfile.investigation.resultEntryConfigurationDetail;
                              resultEntryProfile.resultType = elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                              if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                                this.filteredCodedDataList = elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                                console.log(this.filteredCodedDataList);
                                resultEntryProfile.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                                resultEntryProfile.isDDl = true
                                resultEntryProfile.isText = false;
                              }
                              else if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'TEXT') {
                                resultEntryProfile.isDDl = false
                                resultEntryProfile.isText = true;
                                resultEntryProfile.type = 'text';
                              }
                              else {
                                resultEntryProfile.isDDl = false
                                resultEntryProfile.isText = false;
                                resultEntryProfile.type = 'number';
                              }
                            }
                            else {
                              resultEntryProfile.isDDl = false;
                              resultEntryProfile.isText = false;
                            }
                          }
                          resultEntryProfile.srNo = elementProfile.srNo;
                          resultEntryProfile.priority = this.item.quickReport;
                          if (this.item.quickReport)
                            resultEntryProfile.displaypriority = "E";
                          else
                            resultEntryProfile.displaypriority = "R";
                          resultEntryProfile.orderdate = this.item.createdAt;
                          resultEntryProfile.referredBy = this.item.doctorName;
                          this.data.push(resultEntryProfile);
                        }
                      })
                      // this.resolveDataCnt = this.resolveDataCnt + 1;
                      // if(this.resolveDataCnt >= this.totalInvestigation) {
                      //   resolve(this.data);
                      //   this.disable();
                      // }

                    }
                  }
                }
                else {
                  /*----------- First time result entry object ------------ */
                  if (inv.investigationHierarchies.length > 0) {
                    /*------------- When investigation is profile and have investigations ------ */
                    inv.investigationHierarchies.sort((a, b) => a.sequence - b.sequence);
                    var invPack = this.ServiceTypeData.find(x => x.id === inv.investigationServiceTypeCode) ? this.ServiceTypeData.find(x => x.id === inv.investigationServiceTypeCode).name : '';
                    if (invPack.toLowerCase() === 'package') {
                      /* when investigation is of package type ---- */
                      if (inv.investigationHierarchies.length > 0) {
                        /*------- Total profiles loop for particular package ---- */
                        inv.investigationHierarchies.forEach(elementProfile => {
                          if (elementProfile.investigation.investigationHierarchies.length > 0) {
                            /* ---- check package --> profile -> investigation ---- */
                            elementProfile.investigation.investigationHierarchies.forEach(elementInv => {
                              if (elementInv.investigation.resultEntryConfigurationDetail && elementInv.investigation.resultEntryConfigurationDetail.resultEntryParameter.length > 0) {
                                elementInv.investigation.resultEntryConfigurationDetail.resultEntryParameter.forEach(elementParam => {
                                  var resultEntryParameter = new ResultEnryModel()
                                  resultEntryParameter.packageId = inv.id;
                                  resultEntryParameter.profileId = elementProfile.investigation.id;
                                  resultEntryParameter.profileName = elementProfile.investigation.name;
                                  resultEntryParameter.investigationId = elementInv.investigation.id;
                                  resultEntryParameter.investigationName = elementInv.investigation.name;
                                  resultEntryParameter.sampleNumber = this.item.sampleNumber;
                                  resultEntryParameter.entryRemarks = '';
                                  resultEntryParameter.requisitionentryId = this.item.id;
                                  resultEntryParameter.parameterId = elementParam.investigation.id;
                                  resultEntryParameter.parameterName = elementParam.investigation.name;
                                  resultEntryParameter.entryRemarks = '';
                                  resultEntryParameter.requisitionentryId = this.item.id;
                                  if (elementParam.investigation.resultEntryConfigurationDetail) {
                                    resultEntryParameter.resultType = elementParam.investigation.resultEntryConfigurationDetail.resultType;
                                    if (elementParam.investigation.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                                      this.filteredCodedDataList = elementParam.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                                      resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                                      resultEntryParameter.isDDl = true
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.codedResult = undefined;
                                    }
                                    else if (elementParam.investigation.resultEntryConfigurationDetail.resultType == 'TEXT') {
                                      resultEntryParameter.isDDl = false
                                      resultEntryParameter.isText = true;
                                      resultEntryParameter.type = 'text';
                                      resultEntryParameter.result = '';
                                    }
                                    else {
                                      resultEntryParameter.isDDl = false
                                      resultEntryParameter.isText = false;
                                      resultEntryParameter.type = 'number';
                                    }
                                  }
                                  else {
                                    resultEntryParameter.isDDl = false;
                                    resultEntryParameter.isText = false;
                                  }
                                  if (elementParam.investigation.investigationSpecimenSamples.length > 0) {
                                    if (this.SpecimenSampleData) {
                                      resultEntryParameter.specimen = this.specimenSample(elementParam.investigation.investigationSpecimenSamples);
                                      //var specimen = this.SpecimenSampleData.find(x => x.id === elementParam.investigation.investigationSpecimenSamples[0].sampleType);
                                      //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                    }
                                  }
                                  if (elementParam.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                                    if (this.uomData.length > 0) {
                                      resultEntryParameter.uom = elementParam.investigation.resultEntryConfigurationDetail.uom;
                                      var uomName = this.uomData.find(x => x.id === elementParam.investigation.resultEntryConfigurationDetail.uom);
                                      resultEntryParameter.uomName = uomName ? uomName.name : "";
                                      resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                                    }
                                    else {
                                      resultEntryParameter.uom = undefined;
                                    }
                                  }
                                  else {
                                    resultEntryParameter.uom = undefined;
                                  }
                                  resultEntryParameter.srNo = srno;
                                  resultEntryParameter.entered = false;
                                  resultEntryParameter.certified = false;
                                  resultEntryParameter.dbcertified = false;
                                  if (inv.derivedResults.derivedResultList.length > 0) {
                                    resultEntryParameter.derivedFormula = true;
                                  }
                                  console.log('vvvPackage11')
                                  resultEntryParameter.derivedFormulaID = elementProfile.investigation.id;
                                  resultEntryParameter.priority = this.item.quickReport;
                                  if (this.item.quickReport)
                                    resultEntryParameter.displaypriority = "E";
                                  else
                                    resultEntryParameter.displaypriority = "R";
                                  resultEntryParameter.orderdate = this.item.createdAt;
                                  resultEntryParameter.referredBy = this.item.doctorName;
                                  this.data.push(resultEntryParameter)
                                });
                                // this.resolveDataCnt = this.resolveDataCnt + 1;
                                // if(this.resolveDataCnt >= this.totalInvestigation) {
                                //   resolve(this.data);
                                //   this.disable();
                                // }
                              }
                            });
                          }
                          else {
                            /*---- when pcakge if profile but have no direct investigations ----*/
                            if (elementProfile.investigation.resultEntryConfigurationDetail && elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.length > 0) {
                              /*- ---------- when package if profile but have no direct investigation but have parameters ---- */
                              elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.forEach(elementParam => {
                                var resultEntryParameter = new ResultEnryModel()
                                resultEntryParameter.packageId = inv.id;
                                resultEntryParameter.profileId = elementProfile.investigation.id;
                                resultEntryParameter.profileName = elementProfile.investigation.name;
                                resultEntryParameter.investigationName = elementProfile.investigation.name;
                                resultEntryParameter.investigationId = elementProfile.investigation.id;

                                resultEntryParameter.sampleNumber = this.item.sampleNumber;
                                resultEntryParameter.entryRemarks = '';
                                resultEntryParameter.requisitionentryId = this.item.id;
                                resultEntryParameter.parameterId = elementParam.investigation.id;
                                resultEntryParameter.parameterName = elementParam.investigation.name;
                                resultEntryParameter.entryRemarks = '';
                                resultEntryParameter.requisitionentryId = this.item.id;
                                if (elementParam.investigation.resultEntryConfigurationDetail) {
                                  resultEntryParameter.resultType = elementParam.investigation.resultEntryConfigurationDetail.resultType;
                                  if (elementParam.investigation.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                                    this.filteredCodedDataList = elementParam.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                                    resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                                    resultEntryParameter.isDDl = true
                                    resultEntryParameter.isText = false;
                                    resultEntryParameter.codedResult = undefined;
                                  }
                                  else if (elementParam.investigation.resultEntryConfigurationDetail.resultType == 'TEXT') {
                                    resultEntryParameter.isDDl = false
                                    resultEntryParameter.isText = true;
                                    resultEntryParameter.type = 'text';
                                    resultEntryParameter.result = '';
                                  }
                                  else {
                                    resultEntryParameter.isDDl = false
                                    resultEntryParameter.isText = false;
                                    resultEntryParameter.type = 'number';
                                  }
                                }
                                else {
                                  resultEntryParameter.isDDl = false;
                                  resultEntryParameter.isText = false;
                                }
                                if (elementParam.investigation.investigationSpecimenSamples.length > 0) {
                                  if (this.SpecimenSampleData) {
                                    resultEntryParameter.specimen = this.specimenSample(elementParam.investigation.investigationSpecimenSamples);
                                    //var specimen = this.SpecimenSampleData.find(x => x.id === elementParam.investigation.investigationSpecimenSamples[0].sampleType);
                                    //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                  }
                                }
                                if (elementParam.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                                  if (this.uomData.length > 0) {
                                    resultEntryParameter.uom = elementParam.investigation.resultEntryConfigurationDetail.uom;
                                    var uomName = this.uomData.find(x => x.id === elementParam.investigation.resultEntryConfigurationDetail.uom);
                                    resultEntryParameter.uomName = uomName ? uomName.name : "";
                                    resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                                  }
                                  else {
                                    resultEntryParameter.uom = undefined;
                                  }
                                }
                                else {
                                  resultEntryParameter.uom = undefined;
                                }
                                resultEntryParameter.srNo = srno;
                                resultEntryParameter.entered = false;
                                resultEntryParameter.certified = false;
                                resultEntryParameter.dbcertified = false;
                                if (inv.derivedResults.derivedResultList.length > 0) {
                                  resultEntryParameter.derivedFormula = true;
                                }
                                console.log('vvvpackage222');
                                resultEntryParameter.derivedFormulaID = elementParam.investigation.id;
                                resultEntryParameter.priority = this.item.quickReport;
                                if (this.item.quickReport)
                                  resultEntryParameter.displaypriority = "E";
                                else
                                  resultEntryParameter.displaypriority = "R";
                                resultEntryParameter.orderdate = this.item.createdAt;
                                resultEntryParameter.referredBy = this.item.doctorName;
                                this.data.push(resultEntryParameter)
                              });
                              // this.resolveDataCnt = this.resolveDataCnt + 1;
                              // if(this.resolveDataCnt >= this.totalInvestigation) {
                              //   resolve(this.data);
                              //   this.disable();
                              // }
                            }
                            else {
                              /*- ---------- when package if profile but have no direct investigation but no parameters ---- */
                              var resultEntryParameter = new ResultEnryModel()
                              resultEntryParameter.packageId = inv.id;
                              resultEntryParameter.profileId = elementProfile.investigation.id;
                              resultEntryParameter.profileName = elementProfile.investigation.name;
                              resultEntryParameter.investigationName = elementProfile.investigation.name;
                              resultEntryParameter.investigationId = elementProfile.investigation.id;

                              resultEntryParameter.sampleNumber = this.item.sampleNumber;
                              resultEntryParameter.entryRemarks = '';
                              resultEntryParameter.requisitionentryId = this.item.id;
                              resultEntryParameter.parameterId = undefined;
                              resultEntryParameter.parameterName = "";
                              resultEntryParameter.entryRemarks = '';
                              resultEntryParameter.requisitionentryId = this.item.id;
                              if (elementProfile.investigation.resultEntryConfigurationDetail) {
                                resultEntryParameter.resultEntryConfigurationDetail = elementProfile.investigation.resultEntryConfigurationDetail;
                                resultEntryParameter.resultType = elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                                if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                                  this.filteredCodedDataList = elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                                  resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                                  resultEntryParameter.isDDl = true
                                  resultEntryParameter.isText = false;
                                  resultEntryParameter.codedResult = undefined;
                                }
                                else if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'TEXT') {
                                  resultEntryParameter.isDDl = false
                                  resultEntryParameter.isText = true;
                                  resultEntryParameter.type = 'text';
                                  resultEntryParameter.result = '';
                                }
                                else {
                                  resultEntryParameter.isDDl = false
                                  resultEntryParameter.isText = false;
                                  resultEntryParameter.type = 'number';
                                }
                              }
                              else {
                                resultEntryParameter.isDDl = false;
                                resultEntryParameter.isText = false;
                              }
                              if (elementProfile.investigation.investigationSpecimenSamples.length > 0) {
                                if (this.SpecimenSampleData) {
                                  resultEntryParameter.specimen = this.specimenSample(elementProfile.investigation.investigationSpecimenSamples);
                                  //var specimen = this.SpecimenSampleData.find(x => x.id === elementProfile.investigation.investigationSpecimenSamples[0].sampleType);
                                  //resultEntryParameter.specimen = specimen ? specimen.name : "";
                                }
                              }
                              if (elementProfile.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                                if (this.uomData.length > 0) {
                                  resultEntryParameter.uom = elementProfile.investigation.resultEntryConfigurationDetail.uom;
                                  var uomName = this.uomData.find(x => x.id === elementProfile.investigation.resultEntryConfigurationDetail.uom);
                                  resultEntryParameter.uomName = uomName ? uomName.name : "";
                                  resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                                }
                                else {
                                  resultEntryParameter.uom = undefined;
                                }
                              }
                              else {
                                resultEntryParameter.uom = undefined;
                              }
                              resultEntryParameter.srNo = srno;
                              resultEntryParameter.entered = false;
                              resultEntryParameter.certified = false;
                              resultEntryParameter.dbcertified = false;
                              if (inv.derivedResults.derivedResultList.length > 0) {
                                resultEntryParameter.derivedFormula = true;
                              }
                              resultEntryParameter.derivedFormulaID = elementProfile.investigation.id;
                              resultEntryParameter.priority = this.item.quickReport;
                              if (this.item.quickReport)
                                resultEntryParameter.displaypriority = "E";
                              else
                                resultEntryParameter.displaypriority = "R";
                              resultEntryParameter.orderdate = this.item.createdAt;
                              resultEntryParameter.referredBy = this.item.doctorName;
                              console.log('8888');
                              this.data.push(resultEntryParameter)
                            }
                          }
                        });
                        // this.resolveDataCnt = this.resolveDataCnt + 1;
                        // if(this.resolveDataCnt >= this.totalInvestigation) {
                        //   resolve(this.data);
                        //   this.disable();
                        // }
                      }
                    }
                    else {
                      /*-------- When investigation is not package but can be profile or direct ----- */
                      var ids: any;
                      var childInvestigationsIds = inv.investigationHierarchies.map(k => k.childInvestigation)

                      inv.investigationHierarchies.forEach(elementProfile => {
                        if (elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.length > 0) {
                          /*---------- when investigation is profile  --- */
                          elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.sort((a, b) => a.seqNo - b.seqNo);
                          var parameterNameIds = elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.map(k => k.parameterName);
                          var parameterDisplayNameData = elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.map(k => k.investigation.displayName);

                          var resultEntryParameter = new ResultEnryModel()
                          resultEntryParameter.sampleNumber = this.item.sampleNumber;
                          resultEntryParameter.profileId = inv.id;
                          resultEntryParameter.profileName = this.investigationList.find(x => x.id === inv.id).name;
                          resultEntryParameter.investigationName = elementProfile.investigation.displayName;//  this.InvestigationData.find(x => x.id === elementProfile.investigation.id).name;
                          resultEntryParameter.investigationId = elementProfile.investigation.id;
                          resultEntryParameter.entryRemarks = '';
                          resultEntryParameter.requisitionentryId = this.item.id;
                          resultEntryParameter.parameterId = parameterNameIds.join(',');
                          resultEntryParameter.parameterName = parameterDisplayNameData.join(',');
                          resultEntryParameter.entryRemarks = '';
                          resultEntryParameter.checked = element.code != null && element.code != "" ? true : false;
                          resultEntryParameter.sectionMasterId = inv.sectionMasterId;
                          resultEntryParameter.requisitionentryId = this.item.id;
                          if (elementProfile.investigation.resultEntryConfigurationDetail) {
                            resultEntryParameter.resultEntryConfigurationDetail = elementProfile.investigation.resultEntryConfigurationDetail;
                            resultEntryParameter.resultType = elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                            if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                              this.filteredCodedDataList = elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                              resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                              resultEntryParameter.isDDl = true
                              resultEntryParameter.isText = false;
                              resultEntryParameter.codedResult = undefined;
                            }
                            else if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'TEXT') {
                              resultEntryParameter.isDDl = false
                              resultEntryParameter.isText = true;
                              resultEntryParameter.type = 'text';
                              resultEntryParameter.result = '';
                            }
                            else {
                              resultEntryParameter.isDDl = false
                              resultEntryParameter.isText = false;
                              resultEntryParameter.type = 'number';
                              // resultEntry.result = '0';
                            }
                          }
                          else {
                            resultEntryParameter.isDDl = false;
                            resultEntryParameter.isText = false;
                          }
                          if (elementProfile.investigation.investigationSpecimenSamples.length > 0) {
                            if (this.SpecimenSampleData) {
                              resultEntryParameter.specimen = this.specimenSample(elementProfile.investigation.investigationSpecimenSamples);
                              //var specimen = this.SpecimenSampleData.find(x => x.id === elementProfile.investigation.investigationSpecimenSamples[0].sampleType);
                              //resultEntryParameter.specimen = specimen ? specimen.name : "";
                            }
                          }
                          if (elementProfile.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                            if (this.uomData.length > 0) {
                              resultEntryParameter.uom = elementProfile.investigation.resultEntryConfigurationDetail.uom;
                              var uomName = this.uomData.find(x => x.id === elementProfile.investigation.resultEntryConfigurationDetail.uom);
                              resultEntryParameter.uomName = uomName ? uomName.name : "";
                              resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                            }
                            else {
                              resultEntryParameter.uom = undefined;
                            }
                          }
                          else {
                            resultEntryParameter.uom = undefined;
                          }
                          resultEntryParameter.srNo = this.item.requisitionorderEntryDtl.find(x => inv.id == x.investigationId)?.srNo;
                          resultEntryParameter.entered = false;
                          resultEntryParameter.certified = false;
                          resultEntryParameter.dbcertified = false;
                          if (elementProfile.investigation.derivedResults.derivedResultList.length > 0) {
                            resultEntryParameter.derivedFormula = true;
                          }
                          resultEntryParameter.derivedFormulaID = elementProfile.investigation.id;
                          resultEntryParameter.priority = this.item.quickReport;
                          if (this.item.quickReport)
                            resultEntryParameter.displaypriority = "E";
                          else
                            resultEntryParameter.displaypriority = "R";
                          resultEntryParameter.orderdate = this.item.createdAt;
                          resultEntryParameter.referredBy = this.item.doctorName;
                          console.log('vvv44');
                          console.log(this.item);
                          this.data.push(resultEntryParameter)

                          // elementProfile.investigation.resultEntryConfigurationDetail.resultEntryParameter.forEach(parameterElement => {
                          //   var resultEntryParameter = new ResultEnryModel()
                          //   resultEntryParameter.sampleNumber = this.item.sampleNumber;
                          //   resultEntryParameter.profileId = inv.id;
                          //   resultEntryParameter.profileName = this.investigationList.find(x => x.id === inv.id).name;
                          //   resultEntryParameter.investigationName = elementProfile.investigation.displayName;// this.childInvestigationData.find(x => x.id === elementProfile.childInvestigation).name;
                          //   resultEntryParameter.investigationId = elementProfile.childInvestigation;
                          //   resultEntryParameter.entryRemarks = '';
                          //   resultEntryParameter.requisitionentryId = this.item.id;
                          //   resultEntryParameter.parameterId = parameterElement.parameterName;
                          //   resultEntryParameter.parameterName = parameterElement.investigation.displayName;// this.InvestigationData.find(x => x.id === parameterElement.parameterName).name;
                          //   resultEntryParameter.entryRemarks = '';
                          //   console.log('vvv3');
                          //   if(parameterElement.investigation.resultEntryConfigurationDetail) {
                          //     resultEntryParameter.resultType = parameterElement.investigation.resultEntryConfigurationDetail.resultType;
                          //     if(parameterElement.investigation.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                          //       this.filteredCodedDataList = parameterElement.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                          //       resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                          //       resultEntryParameter.isDDl = true
                          //       resultEntryParameter.isText = false;
                          //       resultEntryParameter.codedResult = undefined;
                          //     }
                          //     else if(parameterElement.investigation.resultEntryConfigurationDetail.resultType == 'TEXT') {
                          //       resultEntryParameter.isDDl = false
                          //       resultEntryParameter.isText = true;
                          //       resultEntryParameter.type = 'text';
                          //       resultEntryParameter.result = '';
                          //     }
                          //     else {
                          //       resultEntryParameter.isDDl = false
                          //       resultEntryParameter.isText = false;
                          //       resultEntryParameter.type = 'number';
                          //     }
                          //   }
                          //   else {
                          //     resultEntryParameter.isDDl = false;
                          //     resultEntryParameter.isText = false;
                          //   }
                          //   if(parameterElement.investigation.investigationSpecimenSamples.length > 0) {
                          //     if(this.SpecimenSampleData) {
                          //       resultEntryParameter.specimen = this.specimenSample(parameterElement.investigation.investigationSpecimenSamples);
                          //       //var specimen = this.SpecimenSampleData.find(x => x.id === parameterElement.investigation.investigationSpecimenSamples[0].sampleType);
                          //       //resultEntryParameter.specimen = specimen ? specimen.name : "";
                          //     }
                          //   }
                          //   if(parameterElement.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                          //     if(this.uomData.length > 0) {
                          //       resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.uom;
                          //       var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.uom);
                          //       resultEntryParameter.uomName = uomName ? uomName.name : "";
                          //       resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                          //     }
                          //     else {
                          //       resultEntryParameter.uom = undefined;
                          //     }
                          //   }
                          //   else {
                          //     resultEntryParameter.uom = undefined;
                          //   }
                          //   resultEntryParameter.srNo = srno;
                          //   resultEntryParameter.entered = false;
                          //   resultEntryParameter.certified = false;
                          //   resultEntryParameter.dbcertified = false;
                          //   if(inv.derivedResults.derivedResultList.length > 0) {
                          //     resultEntryParameter.derivedFormula = true;
                          //   }
                          //   resultEntryParameter.derivedFormulaID = parameterElement.investigation.id;
                          //   resultEntryParameter.priority = this.item.quickReport;
                          //   if (this.item.quickReport)
                          //     resultEntryParameter.displaypriority = "E";
                          //   else
                          //     resultEntryParameter.displaypriority = "R";
                          //   resultEntryParameter.orderdate = this.item.createdAt;
                          //   resultEntryParameter.referredBy = this.item.doctorName;
                          //   console.log('7777');
                          //   this.data.push(resultEntryParameter)
                          // })
                          // this.resolveDataCnt = this.resolveDataCnt + 1;
                          // if(this.resolveDataCnt >= this.totalInvestigation) {
                          //   resolve(this.data);
                          //   this.disable();
                          // }

                        }
                        else {
                          /* when investigation is direct ----- */
                          var resultEntryParameter = new ResultEnryModel()
                          resultEntryParameter.sampleNumber = this.item.sampleNumber;
                          resultEntryParameter.profileId = inv.id;
                          resultEntryParameter.profileName = this.investigationList.find(x => x.id === inv.id).name;
                          resultEntryParameter.investigationName = elementProfile.investigation.displayName;//  this.InvestigationData.find(x => x.id === elementProfile.investigation.id).name;
                          resultEntryParameter.investigationId = elementProfile.investigation.id;
                          resultEntryParameter.entryRemarks = '';
                          resultEntryParameter.requisitionentryId = this.item.id;
                          resultEntryParameter.parameterId = undefined;
                          resultEntryParameter.parameterName = '';
                          resultEntryParameter.entryRemarks = '';
                          resultEntryParameter.requisitionentryId = this.item.id;
                          if (elementProfile.investigation.resultEntryConfigurationDetail) {
                            resultEntryParameter.resultEntryConfigurationDetail = elementProfile.investigation.resultEntryConfigurationDetail;
                            resultEntryParameter.resultType = elementProfile.investigation.resultEntryConfigurationDetail.resultType;
                            if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                              this.filteredCodedDataList = elementProfile.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                              resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                              resultEntryParameter.isDDl = true
                              resultEntryParameter.isText = false;
                              resultEntryParameter.codedResult = undefined;
                            }
                            else if (elementProfile.investigation.resultEntryConfigurationDetail.resultType == 'TEXT') {
                              resultEntryParameter.isDDl = false
                              resultEntryParameter.isText = true;
                              resultEntryParameter.type = 'text';
                              resultEntryParameter.result = '';
                            }
                            else {
                              resultEntryParameter.isDDl = false
                              resultEntryParameter.isText = false;
                              resultEntryParameter.type = 'number';
                              // resultEntry.result = '0';
                            }
                          }
                          else {
                            resultEntryParameter.isDDl = false;
                            resultEntryParameter.isText = false;
                          }
                          if (elementProfile.investigation.investigationSpecimenSamples.length > 0) {
                            if (this.SpecimenSampleData) {
                              resultEntryParameter.specimen = this.specimenSample(elementProfile.investigation.investigationSpecimenSamples);
                              //var specimen = this.SpecimenSampleData.find(x => x.id === elementProfile.investigation.investigationSpecimenSamples[0].sampleType);
                              //resultEntryParameter.specimen = specimen ? specimen.name : "";
                            }
                          }
                          if (elementProfile.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                            if (this.uomData.length > 0) {
                              resultEntryParameter.uom = elementProfile.investigation.resultEntryConfigurationDetail.uom;
                              var uomName = this.uomData.find(x => x.id === elementProfile.investigation.resultEntryConfigurationDetail.uom);
                              resultEntryParameter.uomName = uomName ? uomName.name : "";
                              resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                            }
                            else {
                              resultEntryParameter.uom = undefined;
                            }
                          }
                          else {
                            resultEntryParameter.uom = undefined;
                          }
                          resultEntryParameter.srNo = srno;
                          resultEntryParameter.entered = false;
                          resultEntryParameter.certified = false;
                          resultEntryParameter.dbcertified = false;
                          if (elementProfile.investigation.derivedResults.derivedResultList.length > 0) {
                            resultEntryParameter.derivedFormula = true;
                          }
                          resultEntryParameter.derivedFormulaID = elementProfile.investigation.id;
                          resultEntryParameter.priority = this.item.quickReport;
                          if (this.item.quickReport)
                            resultEntryParameter.displaypriority = "E";
                          else
                            resultEntryParameter.displaypriority = "R";
                          resultEntryParameter.orderdate = this.item.createdAt;
                          resultEntryParameter.referredBy = this.item.doctorName;
                          console.log('vvv44');
                          this.data.push(resultEntryParameter)
                        }
                      })
                      // this.resolveDataCnt = this.resolveDataCnt + 1;
                      // if(this.resolveDataCnt >= this.totalInvestigation) {
                      //   resolve(this.data);
                      //   this.disable();
                      // }

                    }
                  }
                  else {
                    /* When investigation is direct investigation ------ */
                    if (inv.resultEntryConfigurationDetail && inv.resultEntryConfigurationDetail.resultEntryParameter.length > 0) {
                      /*--------- when investigation is direct and has parameters ---- */
                      if (inv.resultEntryConfigurationDetail.resultEntryParameter.length > 0) {
                        inv.resultEntryConfigurationDetail.resultEntryParameter.sort((a, b) => a.seqNo - b.seqNo);
                        var parameterNameIds = inv.resultEntryConfigurationDetail.resultEntryParameter.map(k => k.parameterName);
                        var parameterDisplayNameData = inv.resultEntryConfigurationDetail.resultEntryParameter.map(k => k.investigation.displayName);

                        var resultEntryParameter = new ResultEnryModel()
                        resultEntryParameter.sampleNumber = this.item.sampleNumber;
                        resultEntryParameter.packageId = undefined;
                        resultEntryParameter.profileId = this.item.requisitionorderEntryDtl.find(x => inv.id == x.investigationId)?.profileId;
                        resultEntryParameter.profileName = resultEntryParameter.profileId != '00000000-0000-0000-0000-000000000000' ? this.profileData?.length > 0 ? this.profileData.find(x => x.id == resultEntryParameter.profileId)?.name : '' : '';
                        resultEntryParameter.investigationName = inv.displayName
                        resultEntryParameter.investigationId = inv.id;
                        resultEntryParameter.entryRemarks = '';
                        resultEntryParameter.requisitionentryId = this.item.id;
                        resultEntryParameter.parameterId = parameterNameIds.join(',');
                        resultEntryParameter.parameterName = parameterDisplayNameData.join(',');// this.InvestigationData.find(x => x.id === parameterElement.parameterName).name;
                        resultEntryParameter.entryRemarks = '';
                        resultEntryParameter.requisitionentryId = this.item.id;
                        let code = this.item.requisitionorderEntryDtl.find(x => inv.id == x.investigationId)?.code;
                        resultEntryParameter.checked = code && code != null && code != "" ? true : false;
                        resultEntryParameter.sectionMasterId = inv.sectionMasterId;
                        resultEntryParameter.specimen = this.item.requisitionorderEntryDtl.find(x => inv.id == x.investigationId)?.specimenName;
                        // if(inv.resultEntryConfigurationDetail) {
                        //   resultEntryParameter.resultType = parameterElement.resultType;
                        //   if(parameterElement.resultType == 'CODEDELEMENT') {
                        //     this.filteredCodedDataList = parameterElement.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                        //     resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                        //     resultEntryParameter.isDDl = true
                        //     resultEntryParameter.isText = false;
                        //     resultEntryParameter.codedResult = undefined;
                        //   }
                        //   else if(parameterElement.resultType == 'TEXT') {
                        //     resultEntryParameter.isDDl = false
                        //     resultEntryParameter.isText = true;
                        //     resultEntryParameter.type = 'text';
                        //     resultEntryParameter.result = '';
                        //   }
                        //   else {
                        //     resultEntryParameter.isDDl = false
                        //     resultEntryParameter.isText = false;
                        //     resultEntryParameter.type = 'number';
                        //     // resultEntry.result = '0';
                        //   }
                        // }
                        // else {
                        //   resultEntryParameter.isDDl = false;
                        //   resultEntryParameter.isText = false;
                        // }
                        // if(parameterElement.investigation.investigationSpecimenSamples.length > 0) {
                        //   if(this.SpecimenSampleData) {
                        //     resultEntryParameter.specimen = this.specimenSample(parameterElement.investigation.investigationSpecimenSamples);
                        //     //var specimen = this.SpecimenSampleData.find(x => x.id === parameterElement.investigation.investigationSpecimenSamples[0].sampleType);
                        //     //resultEntryParameter.specimen = specimen ? specimen.name : "";
                        //   }
                        // }
                        // if(parameterElement.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                        //   if(this.uomData.length > 0) {
                        //     resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.uom;
                        //     var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.uom);
                        //     resultEntryParameter.uomName = uomName ? uomName.name : "";
                        //     resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                        //   }
                        //   else {
                        //     resultEntryParameter.uom = undefined;
                        //   }
                        // if(parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange.length > 0) {
                        //   resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom;
                        //   var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom);
                        //   resultEntryParameter.uomName = uomName ? uomName.name : "";
                        // }
                        // else {
                        //   if(parameterElement.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                        //     resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.uom;
                        //     var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.uom);
                        //     resultEntryParameter.uomName = uomName ? uomName.name : "";
                        //   }
                        //   else {
                        //     resultEntryParameter.uom = undefined;
                        //   }
                        // }
                        // }
                        // }
                        // else {
                        //   resultEntryParameter.uom = undefined;
                        // }
                        resultEntryParameter.srNo = this.item.requisitionorderEntryDtl.find(x => inv.id == x.investigationId)?.srNo;
                        resultEntryParameter.entered = false;
                        resultEntryParameter.certified = false;
                        resultEntryParameter.dbcertified = false;
                        // if(parameterElement.investigation.derivedResults.derivedResultList.length > 0) {
                        //   resultEntryParameter.derivedFormula = true;
                        // }
                        resultEntryParameter.derivedFormulaID = inv.id; //parameterElement.investigation.id;
                        resultEntryParameter.priority = this.item.quickReport;
                        if (this.item.quickReport)
                          resultEntryParameter.displaypriority = "E";
                        else
                          resultEntryParameter.displaypriority = "R";
                        resultEntryParameter.orderdate = this.item.createdAt;
                        resultEntryParameter.referredBy = this.item.doctorName;
                        console.log('666');
                        this.data.push(resultEntryParameter);
                        // inv.resultEntryConfigurationDetail.resultEntryParameter.forEach(parameterElement => {
                        //   var resultEntryParameter = new ResultEnryModel()
                        //   resultEntryParameter.sampleNumber = this.item.sampleNumber;
                        //   resultEntryParameter.packageId = undefined;
                        //   resultEntryParameter.profileId = undefined;
                        //   resultEntryParameter.profileName = '';
                        //   resultEntryParameter.investigationName = inv.displayName
                        //   resultEntryParameter.investigationId = inv.id;
                        //   resultEntryParameter.entryRemarks = '';
                        //   resultEntryParameter.requisitionentryId = this.item.id;
                        //   resultEntryParameter.parameterId = parameterElement.parameterName;
                        //   resultEntryParameter.parameterName = parameterElement.investigation.displayName;// this.InvestigationData.find(x => x.id === parameterElement.parameterName).name;
                        //   resultEntryParameter.entryRemarks = '';
                        //   resultEntryParameter.requisitionentryId = this.item.id;
                        //   if(inv.resultEntryConfigurationDetail) {
                        //     resultEntryParameter.resultType = parameterElement.resultType;
                        //     if(parameterElement.resultType == 'CODEDELEMENT') {
                        //       this.filteredCodedDataList = parameterElement.investigation.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                        //       resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                        //       resultEntryParameter.isDDl = true
                        //       resultEntryParameter.isText = false;
                        //       resultEntryParameter.codedResult = undefined;
                        //     }
                        //     else if(parameterElement.resultType == 'TEXT') {
                        //       resultEntryParameter.isDDl = false
                        //       resultEntryParameter.isText = true;
                        //       resultEntryParameter.type = 'text';
                        //       resultEntryParameter.result = '';
                        //     }
                        //     else {
                        //       resultEntryParameter.isDDl = false
                        //       resultEntryParameter.isText = false;
                        //       resultEntryParameter.type = 'number';
                        //       // resultEntry.result = '0';
                        //     }
                        //   }
                        //   else {
                        //     resultEntryParameter.isDDl = false;
                        //     resultEntryParameter.isText = false;
                        //   }
                        //   if(parameterElement.investigation.investigationSpecimenSamples.length > 0) {
                        //     if(this.SpecimenSampleData) {
                        //       resultEntryParameter.specimen = this.specimenSample(parameterElement.investigation.investigationSpecimenSamples);
                        //       //var specimen = this.SpecimenSampleData.find(x => x.id === parameterElement.investigation.investigationSpecimenSamples[0].sampleType);
                        //       //resultEntryParameter.specimen = specimen ? specimen.name : "";
                        //     }
                        //   }
                        //   if(parameterElement.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                        //     if(this.uomData.length > 0) {
                        //       resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.uom;
                        //       var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.uom);
                        //       resultEntryParameter.uomName = uomName ? uomName.name : "";
                        //       resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                        //     }
                        //     else {
                        //       resultEntryParameter.uom = undefined;
                        //     }
                        //     // if(parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange.length > 0) {
                        //     //   resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom;
                        //     //   var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom);
                        //     //   resultEntryParameter.uomName = uomName ? uomName.name : "";
                        //     // }
                        //     // else {
                        //     //   if(parameterElement.investigation.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                        //     //     resultEntryParameter.uom = parameterElement.investigation.resultEntryConfigurationDetail.uom;
                        //     //     var uomName = this.uomData.find(x => x.id === parameterElement.investigation.resultEntryConfigurationDetail.uom);
                        //     //     resultEntryParameter.uomName = uomName ? uomName.name : "";
                        //     //   }
                        //     //   else {
                        //     //     resultEntryParameter.uom = undefined;
                        //     //   }
                        //     // }
                        //   }
                        //   // }
                        //   else {
                        //     resultEntryParameter.uom = undefined;
                        //   }
                        //   resultEntryParameter.srNo = srno;
                        //   resultEntryParameter.entered = false;
                        //   resultEntryParameter.certified = false;
                        //   resultEntryParameter.dbcertified = false;
                        //   if(parameterElement.investigation.derivedResults.derivedResultList.length > 0) {
                        //     resultEntryParameter.derivedFormula = true;
                        //   }
                        //   resultEntryParameter.derivedFormulaID = inv.id; //parameterElement.investigation.id;
                        //   resultEntryParameter.priority = this.item.quickReport;
                        //   if (this.item.quickReport)
                        //     resultEntryParameter.displaypriority = "E";
                        //   else
                        //     resultEntryParameter.displaypriority = "R";
                        //   resultEntryParameter.orderdate = this.item.createdAt;
                        //   resultEntryParameter.referredBy = this.item.doctorName;
                        //   console.log('666');
                        //   this.data.push(resultEntryParameter);
                        // });
                        // this.resolveDataCnt = this.resolveDataCnt + 1;
                        // if(this.resolveDataCnt >= this.totalInvestigation) {
                        //   resolve(this.data);
                        //   this.disable();
                        // }

                      }
                    }
                    else {
                      /*--------- when investigation is direct and no parameters ---- */
                      var resultEntryParameter = new ResultEnryModel()
                      resultEntryParameter.sampleNumber = this.item.sampleNumber;
                      resultEntryParameter.profileId = undefined;
                      resultEntryParameter.packageId = undefined;
                      resultEntryParameter.profileName = element.profileId != '00000000-0000-0000-0000-000000000000' ? this.profileData?.length > 0 ? this.profileData.find(x => x.id == element.profileId)?.name : '' : '';
                      resultEntryParameter.investigationName = inv.displayName
                      resultEntryParameter.investigationId = inv.id;
                      resultEntryParameter.entryRemarks = '';
                      resultEntryParameter.requisitionentryId = this.item.id;
                      resultEntryParameter.parameterId = undefined;
                      resultEntryParameter.parameterName = '';
                      resultEntryParameter.entryRemarks = '';
                      resultEntryParameter.requisitionentryId = this.item.id;
                      resultEntryParameter.sectionMasterId = inv.sectionMasterId;
                      let code = this.item.requisitionorderEntryDtl.find(x => inv.id == x.investigationId)?.code;
                      resultEntryParameter.checked = code && code != null && code != "" ? true : false;
                      if (inv.investigationSpecimenSamples.length > 0) {
                        if (this.SpecimenSampleData) {
                          resultEntryParameter.specimen = this.specimenSample(inv.investigationSpecimenSamples);
                          //var specimen = this.SpecimenSampleData.find(x => x.id === inv.investigationSpecimenSamples[0].sampleType);
                          //resultEntryParameter.specimen = specimen ? specimen.name : "";
                        }
                      }
                      if (inv.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                        if (this.uomData.length > 0) {
                          resultEntryParameter.uom = inv.resultEntryConfigurationDetail.uom;
                          var uomName = this.uomData.find(x => x.id === inv.resultEntryConfigurationDetail.uom);
                          resultEntryParameter.uomName = uomName ? uomName.name : "";
                          resultEntryParameter.filteredUOMDataList = this.VolumeUomData;
                        }
                        else {
                          resultEntryParameter.uom = undefined;
                        }
                        // if(inv.resultEntryConfigurationDetail.resultEntryReferenceRange.length > 0) {
                        //   resultEntryParameter.uom = inv.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom;
                        //   var uomName = this.uomData.find(x => x.id === inv.resultEntryConfigurationDetail.resultEntryReferenceRange[0].ageFromUom);
                        //   resultEntryParameter.uomName = uomName ? uomName.name : "";
                        // }
                        // else {
                        //   if(inv.resultEntryConfigurationDetail.resultType === "NUMERIC") {
                        //     resultEntryParameter.uom = inv.resultEntryConfigurationDetail.uom;
                        //     var uomName = this.uomData.find(x => x.id === inv.resultEntryConfigurationDetail.uom);
                        //     resultEntryParameter.uomName = uomName ? uomName.name : "";
                        //   }
                        //   else {
                        //     resultEntryParameter.uom = undefined;
                        //   }
                        // }
                      }
                      // }
                      else {
                        resultEntryParameter.uom = undefined;
                      }
                      if (inv.resultEntryConfigurationDetail) {
                        resultEntryParameter.resultType = inv.resultEntryConfigurationDetail.resultType;
                        if (inv.resultEntryConfigurationDetail.resultType == 'CODEDELEMENT') {
                          resultEntryParameter.isDDl = true
                          resultEntryParameter.isText = false;
                          resultEntryParameter.codedResult = undefined;
                          this.filteredCodedDataList = inv.resultEntryConfigurationDetail.resultEntryCodedElement.filter(x => !this.CodedDataList.includes(x));
                          resultEntryParameter.filteredCodedDataList = this.getFilteredData(this.filteredCodedDataList);
                        }
                        else if (inv.resultEntryConfigurationDetail.resultType == 'TEXT') {
                          resultEntryParameter.isDDl = false
                          resultEntryParameter.isText = true;
                          resultEntryParameter.type = 'text';
                          resultEntryParameter.result = '';
                        }
                        else {
                          resultEntryParameter.isDDl = false
                          resultEntryParameter.isText = false;
                          resultEntryParameter.type = 'number';
                        }
                      }
                      else {
                        resultEntryParameter.isDDl = false;
                        resultEntryParameter.isText = false;
                      }
                      resultEntryParameter.srNo = this.item.requisitionorderEntryDtl.find(x => inv.id == x.investigationId)?.srNo;
                      resultEntryParameter.entered = false;
                      resultEntryParameter.certified = false;
                      resultEntryParameter.dbcertified = false;
                      if (inv.derivedResults.derivedResultList.length > 0) {
                        resultEntryParameter.derivedFormula = true;
                      }
                      resultEntryParameter.derivedFormulaID = inv.id;
                      resultEntryParameter.priority = this.item.quickReport;
                      if (this.item.quickReport)
                        resultEntryParameter.displaypriority = "E";
                      else
                        resultEntryParameter.displaypriority = "R";
                      resultEntryParameter.orderdate = this.item.createdAt;
                      resultEntryParameter.referredBy = this.item.doctorName;
                      console.log('5555');
                      this.data.push(resultEntryParameter);
                      // this.resolveDataCnt = this.resolveDataCnt + 1;
                      // if(this.resolveDataCnt >= this.totalInvestigation) {
                      //   resolve(this.data);
                      //   this.disable();
                      // }

                    }
                  }
                }
              }
            });

            if (this.data.length > 0) {
              this.data.forEach((element, index) => {
                // element.srNo = index + 1;
                element.investigationName = element.investigationName;
                //var parameterName = element.parameterName;
                //this.parameterData.push(parameterName);
              });
            }

            if (this.filtervalue === "NOTENTERED") {
              this.data = [...this.data.filter(f => f.entered === false)];
            }
            // this.resolveDataCnt = this.resolveDataCnt + 1;
            // if(this.resolveDataCnt >= this.totalInvestigation) {
            //   resolve(this.data);
            //   this.disable();
            // }

            console.log(this.data)
            this.data.sort((a, b) => a.srNo - b.srNo)
            this.data.forEach((row: any) => {
              const selectedRow = this.sampleCollectionItem?.requisitionorderEntryDtl?.find(
                (x) => x.srNo === row.srNo,
              );
              row.sampleGenerated = selectedRow?.sampleGenerated || false;
              row.selectAll = false;
            });
            console.log(this.data)
            resolve(this.data);
            this.getSpecimenGrid();
          })
          .catch((reason) => {
            reject(reason);
          });
      })
    );
    this.InvestigationTable.refresh();
  }

  private BindMasterData(investigationIds: string[], requisitionEntryId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      Promise.all<any[]>([
        this.sharedservice.getAllInvestigationListDistinct(investigationIds),
        this.sharedservice.getInvestigationResultList(investigationIds, requisitionEntryId),
        this.sharedservice.getServiceTypeList("", "")
      ]).then(function (response: any) {
        current.investigationList = response[0];
        current.investigationResultList = response[1];
        current.ServiceTypeData = response[2].value;

        // var token, decoded;
        // token = localStorage.getItem("access_token");
        // decoded = jwt_decode(token);
        // this.item.userId = this.common.getTokenValue("UserId");
        // if(this.item.userId) {
        //   this.sharedservice.getSystemSetting(this.item.userId).then((response) => {
        //     if(response) {
        //       this.item = response;
        //       this.onCollectedBySelection(this.item.collectedBy);
        //     }
        //     else {
        //       this.item.userId = this.common.getTokenValue("UserId");
        //     }
        //   });
        // }

        resolve();
      });
    });
  }

  getFilteredData(filteredCodedDataList) {
    filteredCodedDataList.forEach(filterData => {
      filterData.displayName = this.CodedDataList.find(x => x.id === filterData.codedElement)?.displayName;
    });
    return filteredCodedDataList;
  }

  getSpecimenGrid() {
    this.Speciment.bind(() =>
      new Promise((resolve, reject) => {
        var invIds = this.data.map(x => x.investigationId);
        this.BindSampleCollectionMasterData(invIds)
          .then(() => {
            this.specimenList = this.sampleCollectionItem.specimenDetails;
            console.log(this.specimenList);
            if (this.specimenList.length > 0) {
              this.specimenList.forEach(elementSpecimenDetails => {


                if (this.uomData.length > 0) {
                  var uomName = this.uomData.find(x => x.id === elementSpecimenDetails.uom);
                  elementSpecimenDetails.uomName = uomName ? uomName.name : "";
                }
                if (this.SpecimenSampleData.length > 0) {
                  var sampleName = this.SpecimenSampleData.find(x => x.id === elementSpecimenDetails.specimen);
                  elementSpecimenDetails.sampleName = sampleName ? sampleName.name : "";
                }
                if (this.containerTypeData.length > 0) {
                  var containerTypeName = this.containerTypeData.find(x => x.id === elementSpecimenDetails.containerType);
                  elementSpecimenDetails.containerTypeName = containerTypeName ? containerTypeName.name : "";
                }


              });

            }
            else {

              if (this.sampleCollectionInvestigationList?.length > 0) {
                this.sampleCollectionInvestigationList.forEach((elementInvestigation, index) => {
                  if (elementInvestigation.investigationHierarchies.length > 0) {
                    elementInvestigation.investigationHierarchies.forEach(elementHierarchie => {
                      if (elementHierarchie.investigation.investigationSpecimenSamples.length > 0) {
                        var list = 1;
                        elementHierarchie.investigation.investigationSpecimenSamples.forEach(elementHierarchieSample => {
                          var sample = new RequisitionSpeciment();
                          // sample.srNo = index + 1;

                          sample.srNo = list;
                          console.log("loop1:" + sample.srNo);
                          sample.specimenResult = elementHierarchieSample.volumeRequired;
                          sample.entryRemarks = "";
                          if (this.uomData.length > 0 && elementHierarchieSample.volumeUom) {
                            sample.uom = elementHierarchieSample.volumeUom;
                            var uomName = this.uomData.find(x => x.id === elementHierarchieSample.volumeUom);
                            sample.uomName = uomName ? uomName.name : "";
                          }
                          if (this.SpecimenSampleData.length > 0 && elementHierarchieSample.sampleType) {
                            sample.specimen = elementHierarchieSample.sampleType;
                            var sampleName = this.SpecimenSampleData.find(x => x.id === elementHierarchieSample.sampleType);
                            sample.sampleName = sampleName ? sampleName.name : "";
                          }
                          if (this.containerTypeData.length > 0 && elementHierarchieSample.containerType) {
                            sample.containerType = elementHierarchieSample.containerType;
                            var containerTypeName = this.containerTypeData.find(x => x.id === elementHierarchieSample.containerType);
                            sample.containerTypeName = containerTypeName ? containerTypeName.name : "";
                          }

                          var checkIsExist = this.specimenList.find(x => x.specimen == elementHierarchieSample.sampleType);
                          if (checkIsExist) {
                            checkIsExist.specimenResult = checkIsExist.specimenResult + elementHierarchieSample.volumeRequired;
                          } else {
                            this.specimenList.push(sample);
                          }
                          list++;
                        });
                      }
                    });
                  }
                  if (elementInvestigation.resultEntryConfigurationDetail.resultEntryParameter.length > 0) {
                    elementInvestigation.resultEntryConfigurationDetail.resultEntryParameter.forEach(elementParameter => {
                      if (elementParameter.investigation.investigationSpecimenSamples.length > 0) {
                        var list = 1;
                        elementParameter.investigation.investigationSpecimenSamples.forEach(elementParameterSample => {
                          var sample = new RequisitionSpeciment();
                          sample.srNo = list;
                          console.log("loop2:" + sample.srNo);
                          sample.specimenResult = elementParameterSample.volumeRequired;
                          sample.entryRemarks = "";
                          if (this.uomData.length > 0 && elementParameterSample.volumeUom) {
                            sample.uom = elementParameterSample.volumeUom;
                            var uomName = this.uomData.find(x => x.id === elementParameterSample.volumeUom);
                            sample.uomName = uomName ? uomName.name : "";
                          }
                          if (this.SpecimenSampleData.length > 0 && elementParameterSample.sampleType) {
                            sample.specimen = elementParameterSample.sampleType;
                            var sampleName = this.SpecimenSampleData.find(x => x.id === elementParameterSample.sampleType);
                            sample.sampleName = sampleName ? sampleName.name : "";
                          }
                          if (this.containerTypeData.length > 0 && elementParameterSample.containerType) {
                            sample.containerType = elementParameterSample.containerType;
                            var containerTypeName = this.containerTypeData.find(x => x.id === elementParameterSample.containerType);
                            sample.containerTypeName = containerTypeName ? containerTypeName.name : "";
                          }

                          var checkIsExist = this.specimenList.find(x => x.specimen == elementParameterSample.sampleType);
                          if (checkIsExist) {
                            checkIsExist.specimenResult = checkIsExist.specimenResult + elementParameterSample.volumeRequired;
                          } else {
                            this.specimenList.push(sample);
                          }
                          list++;
                        });
                      }
                    });
                  }
                  else {

                    if (elementInvestigation.investigationSpecimenSamples.length > 0) {
                      //console.log("result:"+elementInvestigation.investigationSpecimenSamples.length);

                      var list = 1;
                      elementInvestigation.investigationSpecimenSamples.forEach((element, index) => {
                        var sample = new RequisitionSpeciment();

                        sample.srNo = list;
                        console.log("loop3:" + sample.srNo);
                        sample.specimenResult = element.volumeRequired;
                        sample.entryRemarks = "";
                        if (this.uomData.length > 0 && element.volumeUom) {
                          sample.uom = element.volumeUom;
                          var uomName = this.uomData.find(x => x.id === element.volumeUom);
                          sample.uomName = uomName ? uomName.name : "";
                        }
                        if (this.SpecimenSampleData.length > 0 && element.sampleType) {
                          sample.specimen = element.sampleType;
                          var sampleName = this.SpecimenSampleData.find(x => x.id === element.sampleType);
                          sample.sampleName = sampleName ? sampleName.name : "";
                        }
                        if (this.containerTypeData.length > 0 && element.containerType) {
                          sample.containerType = element.containerType;
                          var containerTypeName = this.containerTypeData.find(x => x.id === element.containerType);
                          sample.containerTypeName = containerTypeName ? containerTypeName.name : "";
                        }

                        var checkIsExist = this.specimenList.find(x => x.specimen == element.sampleType);
                        if (checkIsExist) {
                          checkIsExist.specimenResult = checkIsExist.specimenResult + element.volumeRequired;
                        } else {

                          this.specimenList.push(sample);
                        }
                        list++;

                      });

                    }
                  }

                });

              }
              var list = 1;
              this.investigationList.forEach((inv, index) => {
                inv.investigationSpecimenSamples.forEach((element, index) => {
                  var sample = new RequisitionSpeciment();
                  sample.srNo = list;
                  console.log("loop3:" + sample.srNo);
                  sample.specimenResult = element.volumeRequired;
                  sample.entryRemarks = "";
                  if (this.uomData.length > 0 && element.volumeUom) {
                    sample.uom = element.volumeUom;
                    var uomName = this.uomData.find(x => x.id === element.volumeUom);
                    sample.uomName = uomName ? uomName.name : "";
                  }
                  if (this.SpecimenSampleData.length > 0 && element.sampleType) {
                    sample.specimen = element.sampleType;
                    var sampleName = this.SpecimenSampleData.find(x => x.id === element.sampleType);
                    sample.sampleName = sampleName ? sampleName.name : "";
                  }
                  if (this.containerTypeData.length > 0 && element.containerType) {
                    sample.containerType = element.containerType;
                    var containerTypeName = this.containerTypeData.find(x => x.id === element.containerType);
                    sample.containerTypeName = containerTypeName ? containerTypeName.name : "";
                  }

                  var checkIsExist = this.specimenList.find(x => x.specimen == element.sampleType);
                  if (checkIsExist) {
                    checkIsExist.specimenResult = checkIsExist.specimenResult + element.volumeRequired;
                  } else {
                    this.specimenList.push(sample);
                  }
                  list++;

                });
              });
            }


            if (this.specimenList.length > 0) {
              var sampleResult = 1;
              this.specimenList.forEach((element, index) => {
                // element.srNo = index + 1;
                console.log(element);
                if (element.specimen == "00000000-0000-0000-0000-000000000000") {
                  this.specimenList.splice(index, 1);
                }
                else {
                  element.srNo = sampleResult;
                  sampleResult++;
                }
              });
            }
            //console.log(this.specimenList);

            this.sampleCollectionItem.specimenDetails = this.specimenList;
            resolve(this.specimenList);
          })
          .catch((reason) => {
            reject(reason);
          });

      })
    );
    this.Speciment.refresh();
  }

  specimenSample(obj) {
    var specimenName = '';
    console.log(obj);
    if (obj.length > 0) {
      obj.forEach(sample => {
        if (this.SpecimenSampleData && this.SpecimenSampleData.length > 0) {
          var specimen = this.SpecimenSampleData.find(x => x.id === sample.sampleType);
          this.specimenSempleName = specimen ? specimen.displayName : "";
          specimenName += this.specimenSempleName + ', ';
        }
      });
      specimenName = specimenName.trim().slice(0, -1);
    }
    return specimenName;
  }

  GetPatientDetail(patientId: string) {
    this.sharedservice
      .getPatientregistration(patientId)
      .then((response) => {
        var country = "";
        var state = "";
        var city = "";
        var street = response["patientContactDetail"].street ? response["patientContactDetail"].street : "";
        var houseNumber = response["patientContactDetail"].houseNumber ? response["patientContactDetail"].houseNumber : "";
        var location = response["patientContactDetail"].location ? response["patientContactDetail"].location : "";
        var address = "";
        var add = "";

        this.sharedservice.getCountryList(" Id eq " + response["patientContactDetail"].countryId + "", "")
          .then((result: any) => {
            if (result.value != null && result.value.length > 0) {
              country = result.value[0].displayName;
              address = country + ',' + state + ',' + city;
            }

            add = street + ',' + houseNumber + ',' + location + ',' + address;
            this.item.address = add;
          });

        this.sharedservice.getStateList(" Id eq " + response["patientContactDetail"].countryId + "", "")
          .then((result: any) => {
            if (result.value != null && result.value.length > 0) {
              state = result.value[0].displayName;
              address = country + ',' + state + ',' + city;
            }

            add = street + ',' + houseNumber + ',' + location + ',' + address;
            this.item.address = add;
          });

        this.sharedservice.getStatetViseCityList(" Id eq " + response["patientContactDetail"].countryId + "", "")
          .then((result: any) => {
            if (result.value != null && result.value.length > 0) {
              city = result.value[0].displayName;
              address = country + ',' + state + ',' + city;
            }

            add = street + ',' + houseNumber + ',' + location + ',' + address;
            this.item.address = add;
          });

        this.item.firstName = response["patregi"].firstName;
        this.item.lastName = response["patregi"].lastName;
        this.item.dob = response["patregi"].dob;
        this.item.gender = response["patregi"].gender;
        // Patient search input binds to `motherCrNo`; show the patient name, not the UHID code.
        this.item.displayCode = response["patregi"].code;
        this.item.motherCrNo = (
          (response["patregi"].firstName || "") + " " + (response["patregi"].lastName || "")
        ).trim();
        this.item.mobileNo = response["patientContactDetail"].mobileNo;

        add = street + ',' + houseNumber + ',' + location + ',' + address;

        this.item.address = add;
        this.item.imagePath = this.sanitizer.bypassSecurityTrustUrl(response["patientPhotographDetail"].imagePath);
      });
  }

  checkTick(item, field) {
    if (field == "printSpecimen") {
      this.sampleCollectionItem.printSpecimen = !this.sampleCollectionItem.printSpecimen;
    }
    else if (field == "externalLabSpecimen") {
      this.sampleCollectionItem.externalLabSpecimen = !this.sampleCollectionItem.externalLabSpecimen;
      this.externalcheck = !this.sampleCollectionItem.externalLabSpecimen;
      if (item.externalLabSpecimen) {
        this.externalLab = false;
        this.extlab = true;
      } else {
        this.externalLab = true;
        this.extlab = false;
      }
      this.ConditionalValidation4();
    }
  }

  ConditionalValidation4() {
    if (this.externalcheck == false) {
      //disabled
      this.fGroup.get("externalLaboratory").setValidators([Validators.required]);
      this.fGroup.get("sendTo").setValidators([Validators.required]);
      this.fGroup.get("sendBy").setValidators([Validators.required]);
    } else if (this.externalcheck == true) {
      //enabled
      this.fGroup.get("externalLaboratory").setValidators(null);
      this.fGroup.get("sendTo").setValidators(null);
      this.fGroup.get("sendBy").setValidators(null);
    }
    this.fGroup.get("externalLaboratory").updateValueAndValidity();
    this.fGroup.get("sendTo").updateValueAndValidity();
    this.fGroup.get("sendBy").updateValueAndValidity();
    this.fGroup.updateValueAndValidity();
  }

  private syncSelectControlsFromModel(): void {
    const emptyGuid = '00000000-0000-0000-0000-000000000000';
    let mode = this.sampleCollectionItem.collectionMode;
    let locId = this.sampleCollectionItem.collectionId;
    let byId = this.sampleCollectionItem.collectedBy;
    if (locId === emptyGuid || locId === '') {
      locId = null;
    }
    if (byId === emptyGuid || byId === '') {
      byId = null;
    }
    // Keep reactive controls and gc-mat-select `selected` aligned with the backing model
    this.fGroup.get("collectionMode")?.patchValue(mode ?? null, { emitEvent: false });
    this.fGroup.get("collectionCenter")?.patchValue(locId ?? null, { emitEvent: false });
    this.fGroup.get("collectedBy")?.patchValue(byId ?? null, { emitEvent: false });

    if (this.collectionModeComponent) {
      this.collectionModeComponent.selected = mode ?? null;
    }
    if (this.collectionCenterComponent) {
      if (locId && locId !== emptyGuid) {
        this.collectionCenterComponent.selected = locId;
      }
    }
    if (this.collectedByComponent) {
      if (byId && byId !== emptyGuid) {
        this.collectedByComponent.selected = byId;
      }
    }
  }

  onModeChange(event) {
    this.sampleCollectionItem.collectionMode = event;
    this.fGroup.get("collectionMode")?.patchValue(event ?? null, { emitEvent: false });
    if (this.collectionModeComponent) {
      this.collectionModeComponent.selected = event ?? null;
    }
    this.fGroup.get("collectedBy").setValidators([Validators.required]);
    if (event == 'COLLECTEDATLABORATORY') {
      this.isHome = false;
      // Include LABORETORY sites; some deployments have no SAMPLELOCATION-only rows.
      this.locationService
        .fetchOdata("(locationtypeid eq 'SAMPLELOCATION' or locationtypeid eq 'LABORETORY')", "")
        .then((response: any) => {
        this.locationDataList = response.value;
        setTimeout(() => this.syncSelectControlsFromModel(), 0);
      });
      this.fGroup.get("collectionCenter").setValidators(null);

      this.fGroup.get("SampleCollectionHome").setValidators(null);
    } else if (event == 'COLLECTEDATSAMPLECOLLECTIONCENTER') {
      this.isHome = false;
      this.locationService.fetchOdata("locationtypeid eq 'SAMPLELOCATION'", "").then((response: any) => {
        this.locationDataList = response.value;
        setTimeout(() => this.syncSelectControlsFromModel(), 0);
      });
      this.fGroup.get("collectionCenter").setValidators(null);
      this.fGroup.get("SampleCollectionHome").setValidators(null);
    } else if (event == 'COLLECTEDATHOME') {
      this.isHome = true;
      this.fGroup.get("SampleCollectionHome").setValidators(null);
      this.fGroup.get("collectionCenter").setValidators(null);

    } else if (event == 'COLLECTEDATPATIENTBED') {
      this.isHome = false;
      this.locationService.fetchOdata("locationtypeid eq 'BED'", "").then((response: any) => {
        this.locationDataList = response.value;
        setTimeout(() => this.syncSelectControlsFromModel(), 0);
      });
      this.fGroup.get("SampleCollectionHome").setValidators(null);
      this.fGroup.get("collectionCenter").setValidators(null);

    }
    this.fGroup.get("collectionCenter").updateValueAndValidity();
    this.fGroup.get("collectedBy").updateValueAndValidity();
    this.fGroup.get("SampleCollectionHome").updateValueAndValidity();
    this.fGroup.updateValueAndValidity();
  }

  onTextValueChange(field) {
    this.sampleCollectionItem[field.text] = field.value;
  }

  onDateChange(field) {
    this.sampleCollectionItem.sampleCollectionDate = field;
  }
  onLocationSelection(event) {
    this.sampleCollectionItem.collectionId = event;
    this.fGroup.get("collectionCenter")?.patchValue(event ?? null, { emitEvent: false });
    if (this.collectionCenterComponent) {
      this.collectionCenterComponent.selected = event ?? null;
    }
  }
  onCollectedBySelection(id) {
    this.sampleCollectionItem.collectedBy = id;
    this.fGroup.get("collectedBy")?.patchValue(id ?? null, { emitEvent: false });
    if (this.collectedByComponent) {
      this.collectedByComponent.selected = id ?? null;
    }
  }
  onsendToSelection(event) {
    if (this.sampleCollectionItem.sendToDetail && this.sampleCollectionItem.sendToDetail != null) {
      this.sampleCollectionItem.sendToDetail.sendTo = event;
    }
    else {
      this.sampleCollectionItem.sendToDetail = new sendToDetail();
      this.sampleCollectionItem.sendToDetail.sendTo = event;
    }
    if (this.sampleCollectionItem.sendToDetail.sendTo) {
      this.sendtodatecheck = true;
      this.fGroup.get("sendDate").setValidators([Validators.required]);
      this.fGroup.get("sendTime").setValidators([Validators.required]);
      this.fGroup.get("sendBy").setValidators([Validators.required]);
    } else {
      this.sendtodatecheck = false;
      this.fGroup.get("sendDate").setValidators(null);
      this.fGroup.get("sendTime").setValidators(null);
      this.fGroup.get("sendBy").setValidators(null);
    }
    this.fGroup.get("sendDate").updateValueAndValidity();
    this.fGroup.get("sendTime").updateValueAndValidity();
    this.fGroup.get("sendBy").updateValueAndValidity();
    this.fGroup.updateValueAndValidity();

  }
  onsendBySelection(event) {
    this.sampleCollectionItem.sendToDetail.sendBy = event;

  }
  onTimeValueChange(field) {
    this.sampleCollectionItem.collectionTime = field.value;
  }
  onTimeValueChangesend(field) {
    this.sampleCollectionItem.sendToDetail.sendTime = field.value;
  }
  get recursiveFGControl() {
    return this.fGroup.controls;
  }
  onDateChangeSend(field) {
    this.sampleCollectionItem.sendToDetail.sendDate = field;
  }
  IsValidDate(inputDate, fcName) {
    try {
      if (inputDate) {
        var dateobj = moment(inputDate);
        if (dateobj.isValid() === false) {
          this.sampleCollectionFormGroup.controls[fcName].setErrors({ 'incorrect': true });
        }
        else {
          this.sampleCollectionFormGroup.controls[fcName].setErrors(null);
        }
      } else {
        this.sampleCollectionFormGroup.controls[fcName].setErrors({ 'required': true });

      }
    } catch {
      this.sampleCollectionFormGroup.controls[fcName].setErrors({ 'incorrect': true });
    }
  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute('disabled', 'true');
    this.fGroup.markAllAsTouched();
    this.submitted = true;
    // this.IsValidDate(this.sampleCollectionItem.sampleCollectionDate, 'CollectionDate');
    if (this.fGroup.invalid) {
      (button as HTMLElement).removeAttribute('disabled');
      return;
    }

    var dateFromat = moment(this.sampleCollectionItem.sampleCollectionDate).format(this.common.momentFormat);
    if (this.sampleCollectionItem.collectionTime) {
      this.sampleCollectionItem.collectionDatetime = moment.utc(dateFromat + ' ' + this.sampleCollectionItem.collectionTime);
    }
    this.sampleCollectionItem.collectionDate = this.sampleCollectionItem.sampleCollectionDate;


    if (this.sampleCollectionItem?.sendToDetail?.sendTime == "") {
      this.sampleCollectionItem.sendToDetail.sendTime = '00:00:00';
    }
    if (this.sampleCollectionItem?.sendToDetail?.sendDate == "") {
      this.sampleCollectionItem.sendToDetail.sendDate = '0001-01-01T00:00:00';
    }

    if (!this.islabConfigBasic) {
      if (this.sampleCollectionItem.requisitionorderEntryDtl.every(ele => ele.sampleGenerated == false)) {
        this.formValidationService.showFailerToast("Select atleast one investigation");
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }
    }

    if (this.sampleCollectionItem.id) {
      if (this.sampleCollectionItem.collectedBy == "00000000-0000-0000-0000-000000000000") {
        this.sampleCollectionItem.collectedBy = "";
        this.submitted = false;
        (button as HTMLElement).removeAttribute('disabled');
        return;
      }

      this.requisitionsEntryService.update(this.sampleCollectionItem).then(
        (response) => {
          this.formValidationService.showSuccessToast(
            this.translationService.translate("Common.UpdateMsg")
          );
          (button as HTMLElement).removeAttribute('disabled');
          this.onBackClick();
        },
        (rejected: RejectedResponse) => {
          this.formValidationService.BindServerErrors(this.fGroup, rejected);
        }
      );
    }
  }

  CallBackPatientInfo(event) {
    this.item = event;
  }
  CallBackGetCrNo(event: any) {
  }
  onVisitNumberchange(event) {
  }

  @HostListener('window:keydown', ['$event'])
  onKeyboardShortcut(event: KeyboardEvent) {
    if (event.ctrlKey && (event.key === 's' || event.key === 'S')) {
      event.preventDefault();
      this.save(event);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.onBackClick();
    } else if (event.altKey && event.shiftKey && (event.key === 'x' || event.key === 'X')) {
      event.preventDefault();
      this.onBackClick();
    }
  }

  onBackClick() {
    this.closeModal.emit();
  }
  returnFunction() {
    return false;
  }
  public additem() {
    let item = new RequisitionSpeciment();
    item.id = undefined;
    item.speciment = undefined;
    //item.sequence = this.Spec.dataSource.data.length + 1
    this.Speciment.addItem(item);
  }

  onRowEdit(event) {
    if (event.result)
      event.entered = true;
    else
      event.entered = false;
  }

  step = 0;
  setStep(index: number) {
    this.step = index;
  }

  nextStep() {
    this.step++;
  }

  prevStep() {
    this.step--;
  }
  ngOnChanges(changes: SimpleChanges) {
    this.item;

    this.requisitionsEntryService.getrequisitionentry(this.item.id).then((response) => {
      this.sampleCollectionItem = response;

      //this.ExternalLabs.find((x)=>x.name==this.sampleCollectionItem.externalLaboratory)
      //this.selectLaboratory(this.sampleCollectionItem.externalLaboratory);

      if (this.sampleCollectionItem.sampleCollectionDate === '0001-01-01T00:00:00') {
        this.sampleCollectionItem.sampleCollectionDate = new Date();
        var _time = new Date();
        this.sampleCollectionItem.collectionTime = (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) + ":" + (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
      } else {
        this.sampleCollectionItem.sampleCollectionDate = new Date();
        var _time = new Date();
        this.sampleCollectionItem.collectionTime = (_time.getHours() < 10 ? "0" + _time.getHours() : _time.getHours()) + ":" + (_time.getMinutes() < 10 ? "0" + _time.getMinutes() : _time.getMinutes());
      }
      if (this.sampleCollectionItem.sampleCollect) {
        this.sampleCollectionItem.collectionMode = 'COLLECTEDATHOME';
        this.sampleCollectionItem.collectionText = this.sampleCollectionItem.collectionAddress;
        this.onModeChange(this.sampleCollectionItem.collectionMode);
      } else {
        this.sampleCollectionItem.collectionMode = 'COLLECTEDATLABORATORY';
        this.onModeChange(this.sampleCollectionItem.collectionMode);
      }
      if (this.sampleCollectionItem.sendToDetail && this.sampleCollectionItem.sendToDetail.sendTime == "00:00:00") {
        this.sampleCollectionItem.sendToDetail.sendTime = '';
      }
      if (this.sampleCollectionItem.sendToDetail && this.sampleCollectionItem.sendToDetail.sendDate == "0001-01-01T00:00:00") {
        this.sampleCollectionItem.sendToDetail.sendDate = '';
      }

      setTimeout(() => this.syncSelectControlsFromModel(), 0);

      /*if(!this.sampleCollectionItem.sendToDetail) {
        this.sampleCollectionItem.sendToDetail = new sendToDetail();
      }*/
    });
    // if(this.item.sampleCollect) {
    //   this.sampleCollectionItem.collectionMode = 'COLLECTEDATHOME';
    //   this.onModeChange(this.sampleCollectionItem.collectionMode)
    // }
  }

  addLabFn(name) {
    return name;
  }

  selectLaboratory(event) {
    if (event) {
      if (event["name"]) {
        this.sampleCollectionItem.externalLaboratory = event["name"];
      } else {
        this.sampleCollectionItem.externalLaboratory = event;
      }
      this.fGroup.get("externalLaboratory").setValidators(null);
      this.fGroup.controls["externalLaboratory"].setErrors(null);
      this.fGroup.updateValueAndValidity();
    }
    else {
      this.CheckAllField();
    }
  }

  CheckAllField(): boolean {
    if ((this.sampleCollectionItem.externalLaboratory == undefined || this.sampleCollectionItem.externalLaboratory == null)) {
      return true;
    } else {
      return false;
    }
  }

  private BindChildInvestigationData(childInvestigationIds?: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!childInvestigationIds) {
        childInvestigationIds = '00000000-0000-0000-0000-000000000000';
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationData(childInvestigationIds),
      ]).then(function (response: any) {
        current.childInvestigationData = response[0];
        resolve();
      });
    });
  }
  private BindInvestigationData(invIds?: any, childInvestigationIds?: any): Promise<void> {
    return new Promise((resolve, reject) => {
      let current = this;
      if (!childInvestigationIds) {
        childInvestigationIds = '00000000-0000-0000-0000-000000000000';
      }
      if (!invIds) {
        invIds = '00000000-0000-0000-0000-000000000000';
      }
      Promise.all<CommonDropdownModel[]>([
        this.sharedservice.getInvestigationData(invIds),
        this.sharedservice.getInvestigationData(childInvestigationIds),
      ]).then(function (response: any) {
        current.InvestigationData = response[0].value;
        current.childInvestigationData = response[1].value;
        resolve();
      });
    });
  }

  onViewClick(row, content) {
    this.parameterData = row
    if (row.parameterName && row.parameterName != null && row.parameterName != "") {
      this.modalReference = this.ngbModal.open(content, { size: "lg" });
    }
    else {
      this.formValidationService.showFailerToast(this.translationService.translate('InvestigationProfile.ParameterValidation'));
    }

  }

  modalClose() {
    if (this.modalReference) {
      this.modalReference.close();
    }
  }

  onCheckboxChange(row, index) {
    console.log(row)
    console.log(index)
    console.log(this.sampleCollectionItem)
    console.log(this.item)
    row.sampleGenerated = !row.sampleGenerated;
    const selectedRow = this.sampleCollectionItem?.requisitionorderEntryDtl?.find(
      (x) => x.srNo === row.srNo,
    );
    if (selectedRow) {
      selectedRow.sampleGenerated = row.sampleGenerated;
    }
  }

  onSelectAllCheckBox(isSelected: boolean) {
    if (!this.InvestigationTable?.dataSource?.data?.length) return;

    this.InvestigationTable.dataSource.data.forEach((row: any, idx: number) => {
      if (this.validateCheckbox(row, idx)) return;
      row.sampleGenerated = isSelected;
      const selectedRow = this.sampleCollectionItem?.requisitionorderEntryDtl?.find(
        (x) => x.srNo === row.srNo,
      );
      if (selectedRow) {
        selectedRow.sampleGenerated = isSelected;
      }
    });
  }

  validateCheckbox(row, index) {
    if (this.islabConfigBasic) {
      return true;
    }
    else {
      if ((!row.sectionMasterId || row.sectionMasterId == null || row.sectionMasterId == '00000000-0000-0000-0000-000000000000')) {
        this.tooltip = 'Define Section Type In Investigation Master';
        return true
      }
      else if ((!row.parameterName || row.parameterName == null || row.parameterName == "")) {
        this.tooltip = 'Define Parameter In Investigation Master';
        return true
      }
      else if ((!row.specimen || row.specimen == null || row.specimen == "")) {
        this.tooltip = 'Define Specimen In Investigation Master';
        return true
      }
      else if ((row.checked == true)) {
        this.tooltip = 'Define Investigation Properly';
        return true
      }
      else {
        this.tooltip = 'Select';
        return false
      }
    }
    // if(this.islabConfigBasic) {
    //   return true;
    // }
    // else {
    //   if ((!row.sectionMasterId || row.sectionMasterId == null || row.sectionMasterId == '00000000-0000-0000-0000-000000000000') || (!row.parameterName || row.parameterName == null || row.parameterName == "") || (row.checked == true) || (!row.specimen || row.specimen == null || row.specimen == "")) {
    //     this.tooltip = 'Define Investigation Properly';
    //     return true
    //   }
    //   else {
    //     this.tooltip = 'Select';
    //     return false
    //   }
    // }
  }
}