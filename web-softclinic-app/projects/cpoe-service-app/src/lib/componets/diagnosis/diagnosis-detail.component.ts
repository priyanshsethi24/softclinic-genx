import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgbModal, NgbTypeahead } from '@ng-bootstrap/ng-bootstrap';
import { CommonDropdownModel, Filter, FormValidationService, MatSelectComponent, ResourceTranslationService } from 'pck-general-components';
import { DiagnosisHierarchyModel } from '../../models/diagnosis-hierarchy-model';
import { DiagnosisModel, DiagnosisTreeData } from '../../models/diagnosis-model';
import { DiagnosisService } from '../../services/Diagnosis-service';
import { SharedService } from '../../services/shared.service';
import { DiagnosisDataComponent } from './diagnosis-data/diagnosis-data.component';
import { id } from 'date-fns/locale';

@Component({
  selector: 'cpoe-diagnosis-detail',
  templateUrl: './diagnosis-detail.component.html',
  styleUrls: ['./diagnosis-detail.component.scss']
})
export class DiagnosisDetailComponent implements OnInit {
  @ViewChild('DiagnosisDataComponent', { static: true })
  private DiagnosisData: DiagnosisDataComponent;
  @ViewChild('terminologylist', { static: true })
  public terminologylistComponent: MatSelectComponent;


  @Input() item: DiagnosisModel = new DiagnosisModel();
  parent: DiagnosisHierarchyModel;
  // terminologyData: CommonDropdownModel[];
  parentDiagnosisData: CommonDropdownModel[];
  propertytypeData: CommonDropdownModel[];
  propertytypeFilterData: CommonDropdownModel[];
  temp: CommonDropdownModel[];
  propertydisable = true;
  isChild: boolean = false;
  addCustomUser = (term) => ({ id: term, name: term });
  module: string = "DIAGNOSIS";
  filter: Filter = new Filter(1, 10);
  PropertyType: any = [];
  tempdata: any = [];
  data: any = []; @ViewChild('instance', { static: true }) instance: NgbTypeahead;
  @Input() submitted;
  // @Input() itemCategoryUOMAccountformGroup: FormGroup;
  @Input() currentNode: DiagnosisTreeData;
  @Output() addedNode = new EventEmitter;
  @Output() addedParentNode = new EventEmitter;
  @Output() edittedNode = new EventEmitter;
  @Output() cancelNode = new EventEmitter;
  @Input() DiagnosisModel = new DiagnosisModel();
  @Input() formGroup: FormGroup;
  diagnosisDataForm = new FormGroup({
    AssociationTypeId: new FormControl("", Validators.required),
    PropertyTypeId: new FormControl(null),
    Code: new FormControl(null),
    Description: new FormControl("", Validators.required),
  });
  diagnosisDataList: any;
  constructor(private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    private diagnosisService: DiagnosisService,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService) { }
  reloadComponent() {
    let currentUrl = "/cpoe/diagnosis";
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
    this.router.onSameUrlNavigation = 'reload';
    this.router.navigate([currentUrl]);
  }
  ngOnInit() {
    this.ServiceData();
    // this.PropertTypeData();
    this.diagnosisService.fetch_Enum('PropertyType').then((response: any) => {
      this.propertytypeData = [{ 'id': '', 'name': '', 'displayName': '' }];
      this.propertytypeData = [{ 'id': '', 'name': '', 'displayName': '' }];
      for (var i of response) {
        this.propertytypeData.push(i);
      }
      this.getprentdata(this.item.hierarchyLevel);
      if (this.item.hierarchyLevel === 3) {
        this.propertytypeData = [];
        this.isChild = true;
        this.propertytypeData.push({ 'id': 'DIAGNOSIS', 'name': '4', 'displayName': 'Diagnosis' });
        this.propertytypeData.push({ 'id': 'SUBBLOCK', 'name': '3', 'displayName': 'SubBlock' });
      } else
        this.isChild = false;

    });
    this.route.params.subscribe((params) => {
      var id = params["id"];
      if (id) {
        this.diagnosisService
          .getDiagnosis(id)
          .then((response) => {
            this.item = response;
            this.bindChildData();
            if (this.item.hierarchyLevel == 1) {
              this.PropertyType = [];
              this.propertydisable = true;
              this.item.parentId = null;
            } else {
              this.PropertyType = [];
              this.propertydisable = false;
              for (var i = 1; i <= this.propertytypeData.length; i++) {
                if (this.item.hierarchyLevel == i) {
                  this.item.property = this.propertytypeData[i].id;
                  if (i == 4) {
                    this.PropertyType.push(this.propertytypeData[i - 2].id);
                    this.PropertyType.push(this.propertytypeData[i - 1].id);
                  } else {
                    this.PropertyType.push(this.propertytypeData[i - 1].id);
                  }
                }
              }
              this.diagnosisService.GetDiagnosisAllDataList().then((response) => {
                this.tempdata = response;
                this.parentDiagnosisData = [];
                this.PropertyType = this.PropertyType.filter((element, i) => i === this.PropertyType.indexOf(element))
                for (var i = 0; i < this.PropertyType.length; i++) {
                  this.data = [];
                  this.temp = [];
                  this.data = this.tempdata.filter(x => x.property == this.PropertyType[i]);
                  for (var j = 0; j < this.data.length; j++) {
                    this.parentDiagnosisData.push({ id: this.data[j].id, name: this.data[j].description, displayName: this.data[j].description });
                  }
                }
              })
            }
          });
      } else {
        this.item.status = "ACTIVE";
        this.bindChildData();
        this.bindChildInclusionData();
        this.bindChildExclusionData();

      }
    });
  }
  public bindChildData() {
    var ids = this.item.diagnosisData ? this.item.diagnosisData.map(x => x.description) : [];
    this.bindData(ids).then(() => {
      this.item.diagnosisData.forEach(element => {
        var diagnosis = this.diagnosisDataList.find(x => x.id == element.description)
        if (diagnosis) {
          element.displayNameDescription = diagnosis.description;
        }
      });
      this.DiagnosisData.data = this.item.diagnosisData;
      this.DiagnosisData.bindcompo();
    })

  }
  public bindChildInclusionData() {
    var ids = this.DiagnosisData.inclusionsData ? this.DiagnosisData.inclusionsData.map(x => x.description) : [];
    this.bindData(ids).then(() => {
      this.DiagnosisData.inclusionsData.forEach(element => {
        var diagnosis = this.diagnosisDataList.find(x => x.id == element.description)
        if (diagnosis) {
          element.displayNameDescription = diagnosis.description;
        }
      });
      this.DiagnosisData.inclusionsData = this.item.inclusionsItem;
      this.DiagnosisData.bindInclusionsCompo();
    })
  }

  public bindChildExclusionData() {
    var ids = this.DiagnosisData.exclusionsData ? this.DiagnosisData.exclusionsData.map(x => x.description) : [];
    this.bindData(ids).then(() => {
      this.DiagnosisData.exclusionsData.forEach(element => {
        var diagnosis = this.diagnosisDataList.find(x => x.id == element.description)
        if (diagnosis) {
          element.displayNameDescription = diagnosis.description;
        }
      });
      this.DiagnosisData.exclusionsData = this.item.exclusionsItem;
      this.DiagnosisData.bindExclusionscCompo();
    })
  }

  public ServiceData() {
    this.sharedservice.getTerminologyNamespce("", "name,displayName,id").then((response: any) => {
      // this.terminologyData = response.value;
      this.terminologylistComponent.setDataSource(response.value);
    });
  }
  public PropertTypeData() {
    this.diagnosisService.fetch_Enum('PropertyType').then((response: any) => {
      this.propertytypeData = [{ 'id': '', 'name': '', 'displayName': '' }];
      this.propertytypeData = [{ 'id': '', 'name': '', 'displayName': '' }];
      for (var i of response) {
        this.propertytypeData.push(i);
      }
    });
  }
  get f() {
    return this.formGroup.controls;
  }

  onStatusChange(status) {
    this.item.status = status;
  }

  onCodeChange(code) {
    this.item.code = code;
  }

  onchargesensitiveChange(item) {
    this.item.sensitive = !item.sensitive;
  }

  onchargenotifiableChange(item) {
    this.item.notifiable = !item.notifiable;
  }


  getprentdata(level: any) {
    var Hleval = level;
    if (level != null) {
      if (Hleval != null && Hleval <= 4 && Hleval > 0 && Hleval != -1) {
        this.formGroup.controls["HierarchyLevel"].setErrors(null);
        this.formGroup.updateValueAndValidity();
        if (Hleval == 1) {
          this.PropertyType = [];

          this.propertydisable = true;
          this.item.parentId = null;

          for (var i = 1; i <= this.propertytypeData.length; i++) {
            if (Hleval == i) {
              this.item.property = this.propertytypeData[i].id;
            }
          }
        } else {
          this.PropertyType = [];
          this.propertydisable = false;

          for (var i = 1; i <= this.propertytypeData.length; i++) {
            if (Hleval == i) {
              this.item.property = this.propertytypeData[i].id;
              if (i == 4) {
                this.PropertyType.push(this.propertytypeData[i - 2].id);
                this.PropertyType.push(this.propertytypeData[i - 1].id);
              } else {
                this.PropertyType.push(this.propertytypeData[i - 1].id);

              }
            }
          }
          this.diagnosisService.GetDiagnosisAllDataList().then((response) => {
            this.tempdata = response;

            this.parentDiagnosisData = [];
            this.PropertyType = this.PropertyType.filter((element, i) => i === this.PropertyType.indexOf(element))
            for (var i = 0; i < this.PropertyType.length; i++) {
              this.data = [];
              this.temp = [];
              this.data = this.tempdata.filter(x => x.property == this.PropertyType[i]);
              for (var j = 0; j < this.data.length; j++) {
                this.parentDiagnosisData.push({ id: this.data[j].id, name: this.data[j].description, displayName: this.data[j].description });
              }
            }
          })
        }
      } else {
        this.formGroup.controls["HierarchyLevel"].setErrors({ 'CustomError': true });
        this.formGroup.updateValueAndValidity();
        //this.item.hierarchyLevel = null;
        return;
      }
    }
  }
  propertytype(event) {
    for (var i = 1; i <= 4; i++) {
      if (this.isChild) {
        this.item.hierarchyLevel = Number(this.propertytypeData.find(x => x.id == event).name);
      } else
        if (event == this.propertytypeData[i].id) {
          this.item.hierarchyLevel = i;
          this.item.parentId = null;
          if (this.item.hierarchyLevel == 1) {
            this.PropertyType = [];

            this.propertydisable = true;
            this.item.parentId = null;
            this.item.property = event;
          } else {
            this.PropertyType = [];
            this.propertydisable = false;

            for (var i = 1; i <= this.propertytypeData.length; i++) {
              if (this.item.hierarchyLevel == i) {
                this.item.property = this.propertytypeData[i].id;
                if (i == 4) {
                  this.PropertyType.push(this.propertytypeData[i - 2].id);
                  this.PropertyType.push(this.propertytypeData[i - 1].id);
                } else {
                  this.PropertyType.push(this.propertytypeData[i - 1].id);

                }
              }
            }
            this.diagnosisService.GetDiagnosisAllDataList().then((response) => {
              this.tempdata = response;
              this.parentDiagnosisData = [];
              this.PropertyType = this.PropertyType.filter((element, i) => i === this.PropertyType.indexOf(element))
              for (var i = 0; i < this.PropertyType.length; i++) {
                this.data = [];
                this.temp = [];
                this.data = this.tempdata.filter(x => x.property == this.PropertyType[i]);
                for (var j = 0; j < this.data.length; j++) {
                  this.parentDiagnosisData.push({ id: this.data[j].id, name: this.data[j].description, displayName: this.data[j].description });
                }
              }
            })
          }
          break;
        } else {
          this.item.hierarchyLevel = null;

          this.item.parentId = null;
        }
    }
  }
  focusOuthirarchylevel(hleval: any) {
    if (hleval != null && hleval <= 4 && hleval > 0) {
    } else {
      this.item.hierarchyLevel = null;
      this.item.parentId = null;
    }

  }

  save(event) {
    // Disable save button to prevent double-clicks
    const button = event.target || event.srcElement;
    (button as HTMLElement).setAttribute("disabled", "true");
    let buttonElement =
      event.srcElement.disabled === undefined
        ? event.srcElement.parentElement
        : event.srcElement;
    buttonElement.setAttribute("disabled", true);
    try {
      this.submitted = true;
      this.formGroup.markAllAsTouched();
      if (this.formGroup.invalid) {
        (buttonElement as HTMLElement).removeAttribute('disabled');
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }

      if (this.item.parentId == null || this.item.parentId == 'undefined') {
        this.item.parentId = null;
      }
      if (this.item.parentId == null && this.item.property != 'CHAPTER') {
        //this.toastr.error("Please Select Parent Name");
        this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.SelectParent"));
        (buttonElement as HTMLElement).removeAttribute('disabled');
        (buttonElement as HTMLElement).removeAttribute('disabled');
        return;
      }
      // if (this.DiagnosisData.DiagnosisData.isEditMode()) {
      //   this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.Diagnosis"));
      //   (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
      // }
      // if (this.DiagnosisData.InclusionsData.isEditMode()) {
      //   this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.Inclusions"));
      //   (buttonElement as HTMLElement).removeAttribute('disabled');
      //   (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
      // }
      // if (this.DiagnosisData.ExclusionsData.isEditMode()) {
      //   this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.Exclusions"));
      //   (buttonElement as HTMLElement).removeAttribute('disabled');
      //   (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
      // }
      this.item.diagnosisData = this.DiagnosisData.getData();
      this.item.inclusionsItem = this.DiagnosisData.getInclusionsData();
      this.item.exclusionsItem = this.DiagnosisData.getExclusionsData();
      var firstRow = this.item.diagnosisData[0];
      if (this.item.diagnosisData.length > 0)
        if (firstRow.associationTypeId === undefined || firstRow.code === "" || firstRow.description === undefined || firstRow.propertyTypeId === undefined) {
          this.formValidationService.showFailerToast(this.translationService.translate("showSuccessToast.AssociationType"));
          (buttonElement as HTMLElement).removeAttribute('disabled');
          (buttonElement as HTMLElement).removeAttribute('disabled');
          return;
        }
      // if(firstRow.associationTypeId != undefined || firstRow.code != "" || firstRow.description != undefined || firstRow.propertyTypeId != undefined) {
      //   this.formValidationService.showFailerToast("Please first save association-type");
      //   (buttonElement as HTMLElement).removeAttribute('disabled');
      return;
      // }
      const node: DiagnosisTreeData = {
        alias: this.item.alias,
        diagnosisData: this.item.diagnosisData,
        inclusionsItem: this.item.inclusionsItem,
        exclusionsItem: this.item.exclusionsItem,
        code: this.item.code,
        description: this.item.description,
        hierarchyLevel: this.item.hierarchyLevel,
        id: this.item.id,
        notifiable: this.item.notifiable,
        parentId: this.item.parentId,
        property: this.item.property,
        remark: this.item.remark,
        sensitive: this.item.sensitive,
        status: this.item.status,
        terminologyId: this.item.terminologyId,
        isLoading: this.item.isLoading,
        expanded: this.item.expanded,
        IsReadOnly: this.item.IsReadOnly,
        name: this.item.name,
        children: [],
        nodeLevel: this.item.nodeLevel,
        displayName: this.item.displayName,
        ParentId: this.item.parentId,
        parentName: this.item.parentName,
        hasChild: this.item.hasChild,
        terminologyName: this.item.terminologyName,
        disable: this.item.disable,
        freeText: this.item.freeText,
        moduleName: this.item.moduleName
      };
      if (this.item.id && this.item.id != "00000000-0000-0000-0000-000000000000")
        this.edittedNode.emit({ currentNode: this.currentNode, node: node });
      else {
        if (this.item.IsReadOnly) {
          this.addedNode.emit({ currentNode: this.currentNode, node: node });
        }
        else {
          this.addedParentNode.emit(node);
        }
      }
      // if(this.item.id) {
      //   this.diagnosisService.update(this.item).then((response) => {
      //     this.formValidationService.showSuccessToast(
      //       "Your record has been updated !"
      //     );
      //     this.backToList();
      //   }, (rejected: RejectedResponse) => {
      //     this.formValidationService.BindServerErrors(this.formGroup, rejected);
      //   });
      // } else {
      //   this.diagnosisService.create(this.item).then(
      //     (response) => {
      //       this.formValidationService.showSuccessToast(
      //         "Your record has been saved !"
      //       );
      //       this.backToList();
      //     },
      //     (rejected: RejectedResponse) => {
      //       this.formValidationService.BindServerErrors(this.formGroup, rejected);
      //     }
      //   );
      // }
    }
    catch (error) {
      (buttonElement as HTMLElement).removeAttribute('disabled');
    }
  }
  onBackClick() {
    this.backToList();
  }

  private backToList() {
    this.cancelNode.emit(null);
  }

  selectterminologyId(event) {
    this.item.terminologyId = event;
  }
  selectdiagnosisData(event) {
    this.item.parentId = event;
  }
  onTextAreaValueChange(field) {
    this.item[field.text] = field.value;
  }
  onTextValueChange(field) {
    this.item[field.text] = field.value;
    if (field.text === "hierarchyLevel")
      this.getprentdata(field.value);

    if (field.text == "description") {
      this.onBlurEvent(field.value);
    }
  }
  onBlurEvent(field: any) {
    if (field.length > 400) {
      this.formGroup.controls['Description'].setErrors({ CustomError: true });
      return;
    } else {
      this.item.description = field;
    }
  }

  bindData(Ids): Promise<void> {
    return new Promise((resolve) => {
      let current = this;
      Promise.all<CommonDropdownModel[]>([
        this.diagnosisService.fetchOdata("id in(" + Ids + ")", "id,name,displayName,description"),
      ]).then(function (response: any) {
        current.diagnosisDataList = response[0].value;
        resolve();
      });
    });
  }
}
