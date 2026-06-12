import { NestedTreeControl } from '@angular/cdk/tree';
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonDropdownModel, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { DiagnosisModel, DiagnosisTreeData } from '../../../models/diagnosis-model';
import { DiagnosisService } from '../../../services/Diagnosis-service';
import { SharedService } from '../../../services/shared.service';
import { DiagnosisDetailComponent } from '../diagnosis-detail.component';
import { of as observableOf } from 'rxjs';
import { RejectedResponse } from 'pck-api';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DiagnosisDataModel, ExclusionsDiagnosisModel, InclusionsDiagnosisModel } from '../../../models/diagnosis-data-model';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../../utilities/swal-loader-utility';
import { DiagnosisDataComponent } from '../diagnosis-data/diagnosis-data.component';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'cpoe-diagnosis-tree-view',
  templateUrl: './diagnosis-tree-view.component.html',
  styleUrls: ['./diagnosis-tree-view.component.scss']
})
export class DiagnosisTreeViewComponent implements OnInit {

  @ViewChild('DiagnosisDetail', { static: false })
  public DiagnosisDetailComponent: DiagnosisDetailComponent;

  @ViewChild(DiagnosisDataComponent, { static: false }) DiagnosisData: DiagnosisDataComponent;

  currentNode: DiagnosisTreeData;
  itemDiagnosis: DiagnosisModel = new DiagnosisModel();
  nestedTreeControl: NestedTreeControl<DiagnosisTreeData>;
  nestedDataSource: MatTreeNestedDataSource<DiagnosisTreeData>;
  terminologyNameData: CommonDropdownModel[];

  colvisibility: boolean = false;
  submitted = false;

  formGroup = new FormGroup({
    Property: new FormControl("", Validators.required),
    Status: new FormControl(),
    Code: new FormControl("", Validators.required),
    TerminologyId: new FormControl("", Validators.required),
    HierarchyLevel: new FormControl("", Validators.required),
    Description: new FormControl("", Validators.required),
    Alias: new FormControl(null),
    Remark: new FormControl(),
    Sensitive: new FormControl(),
    Parent: new FormControl(null),
    Notifiable: new FormControl()
  });

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private formValidationService: FormValidationService,
    private modalService: NgbModal,
    private diagnosisService: DiagnosisService,
    public translationService: ResourceTranslationService,
    private sharedservice: SharedService,
  ) { }

  ngOnInit() {
    this.nestedTreeControl = new NestedTreeControl<DiagnosisTreeData>(this._getChildren);
    this.nestedDataSource = new MatTreeNestedDataSource();
    this.terminologyData();
    this.diagnosisService.GetAllDiagnosissList().then(
      data => {
        this.sharedservice.getTerminologyNamespce("", "name,displayName,id").then((response: any) => {
          // this.terminologyData = response.value;
          this.terminologyNameData = response.value;

          for(let i = 0; i < data.length; i++) {
            if (data[i].children == null)
              data[i].children = [];



            var terminology = this.terminologyNameData.find(x => x.id == data[i].terminologyId);
            if (terminology)
              data[i].terminologyName = terminology.displayName;
            data[i].hasChild = true;
          }
          var diagonosisList = data.filter((item, i, arr) => arr.findIndex((t) => t.terminologyId === item.terminologyId) === i);
          var terminologyIds = diagonosisList.map(k => k.terminologyId);

          this.nestedDataSource.data = diagonosisList;
        });
      }
    );

  }

  private _getChildren = (node: DiagnosisTreeData) => observableOf(node.children);
  hasNestedChild = (_: number, nodeData: DiagnosisTreeData) => (nodeData.children && nodeData.children.length) > 0;

  public terminologyData() {
    this.sharedservice.getTerminologyNamespce("", "name,displayName,id").then((response: any) => {
      // this.terminologyData = response.value;
      this.terminologyNameData = response.value;
    });
  }

  refreshTreeData() {
    const data = this.nestedDataSource.data;
    this.nestedDataSource.data = null;
    this.nestedDataSource.data = data;
  }

  AddParentNode(node: DiagnosisTreeData) {
    node.id = '00000000-0000-0000-0000-000000000000';
    this.diagnosisService.create(node).then(data => {
      this.nestedDataSource.data.push(data);
      this.ngOnInit();
      this.refreshTreeData();
      this.colvisibility = false;
      this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
    },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
  }


  AddNewNode(currentNode?) {
    this.formGroup.markAsUntouched();
    this.cancelNode();
    setTimeout(() => {

      this.currentNode = new DiagnosisModel();
      if(currentNode == undefined) {
        this.currentNode.hierarchyLevel = 1;
        this.currentNode.property = 'CHAPTER';
      }
      this.currentNode.diagnosisData = new Array<DiagnosisDataModel>();
      this.currentNode.inclusionsItem = new Array<InclusionsDiagnosisModel>();
      this.currentNode.exclusionsItem = new Array<ExclusionsDiagnosisModel>();
      this.currentNode.id = '00000000-0000-0000-0000-000000000000';
      let model = new DiagnosisModel();
      model.diagnosisData = new Array<DiagnosisDataModel>();
      model.inclusionsItem = new Array<InclusionsDiagnosisModel>();
      model.exclusionsItem = new Array<ExclusionsDiagnosisModel>();
      if (this.currentNode.id == "00000000-0000-0000-0000-000000000000" || this.currentNode.id == undefined)
        this.currentNode.status = "ACTIVE";

      if(currentNode) {
        if(currentNode.property === 'CHAPTER') {
          model.property = 'BLOCK';
          model.hierarchyLevel = 2;
          const HierarchyLevel = this.formGroup.controls["HierarchyLevel"];
          const Parent = this.formGroup.controls["Parent"];
          model.disable = true;
          if(currentNode.terminologyName == null || currentNode.terminologyName == undefined) {
            HierarchyLevel.disable()
            Parent.enable();
          }
          else {
            Parent.disable();
            HierarchyLevel.disable();
            model.hierarchyLevel = 1;
            model.property = 'CHAPTER';
          }
          this.formGroup.updateValueAndValidity();
        }
        if(currentNode.property === 'BLOCK') {
          model.property = 'SUBBLOCK';
          model.hierarchyLevel = 3;
        }
        if(currentNode.property === 'SUBBLOCK') {
          model.property = 'DIAGNOSIS';
          model.hierarchyLevel = 4;
          const HierarchyLevel = this.formGroup.controls["HierarchyLevel"];
          model.disable = true;
          HierarchyLevel.disable();
          this.formGroup.updateValueAndValidity();
        }

        model.parentName = currentNode.name;
        if(currentNode.terminologyName == null || currentNode.terminologyName == undefined) {
          model.parentId = currentNode.id;
          model.IsReadOnly = true;
        }
        else {
          model.parentId = null;
          model.IsReadOnly = false;
        }
        model.terminologyId = currentNode.terminologyId;
        model.status = "ACTIVE";
        model.diagnosisData = new Array<DiagnosisDataModel>();
        model.inclusionsItem = new Array<InclusionsDiagnosisModel>();
        model.exclusionsItem = new Array<ExclusionsDiagnosisModel>();
        this.currentNode = model;
        if(this.DiagnosisDetailComponent) {
          this.DiagnosisDetailComponent.item.diagnosisData = new Array<DiagnosisDataModel>();
          this.DiagnosisDetailComponent.item.inclusionsItem = new Array<InclusionsDiagnosisModel>();
          this.DiagnosisDetailComponent.item.exclusionsItem = new Array<ExclusionsDiagnosisModel>();
          this.DiagnosisDetailComponent.bindChildData();
          this.DiagnosisDetailComponent.bindChildInclusionData();
          this.DiagnosisDetailComponent.bindChildExclusionData();
          this.DiagnosisDetailComponent.ngOnInit();
        }
        // this.DiagnosisDetailComponent.reloadComponent();
      }

      this.colvisibility = true;
    }, 20);
  }

  cancelNode() {
    this.refreshTreeData();
    this.colvisibility = false;
  }

  EditNewNode(currentNode) {
    this.cancelNode();
    setTimeout(() => {
      let model = new DiagnosisModel();
      model.parentId = currentNode.parentId;
      model.name = currentNode.name;
      model.displayName = currentNode.displayName;
      model.code = currentNode.code;
      model.id = currentNode.id;
      model.status = currentNode.status;
      model.tenantId = currentNode.tenantId;
      model.nodeLevel = currentNode.nodeLevel;
      model.hasChild = currentNode.hasChild;
      model.displayName = currentNode.displayName;
      model.terminologyId = currentNode.terminologyId;
      model.property = currentNode.property;
      model.hierarchyLevel = currentNode.hierarchyLevel;
      model.description = currentNode.description;
      model.alias = currentNode.alias;
      model.remark = currentNode.remark;
      model.sensitive = currentNode.sensitive;
      model.notifiable = currentNode.notifiable;
      model.terminologyName = currentNode.terminologyName;
      model.diagnosisData = new Array<DiagnosisDataModel>();
      model.diagnosisData = currentNode.diagnosisData;
      this.diagnosisService.getdiagnosisdata(currentNode.id).then(data => {
          if (data != null) {
            model.diagnosisData = data.diagnosisData;
            model.inclusionsItem = data.inclusionsItem;
            model.exclusionsItem = data.exclusionsItem;
          }
          const fatherElement: DiagnosisTreeData = this.diagnosisService.findFatherNode(currentNode.id, this.nestedDataSource.data);
          if(fatherElement[0]) {
            model.parentId = fatherElement[0].id;
            model.parentName = fatherElement[0].name;
          }
          model.IsReadOnly = true;
          this.currentNode = model;
          this.colvisibility = true;
          if(this.DiagnosisDetailComponent) {
            this.DiagnosisDetailComponent.bindChildData();
            this.DiagnosisDetailComponent.bindChildInclusionData();
            this.DiagnosisDetailComponent.bindChildExclusionData();
          }
        });
    }, 20);
  }

  addChildNode(childrenNodeData) {
    childrenNodeData.node.nodeLevel = this.diagnosisService.findNodeMaxNodeLevel(this.nestedDataSource.data) + 1;
    var node = childrenNodeData.node as DiagnosisTreeData;
    node.id = '00000000-0000-0000-0000-000000000000';
    this.diagnosisService.create(node).then(() => {
      this.diagnosisService.GetChildByParentId(node.ParentId).then(resut => {
        const fatherElement: DiagnosisTreeData = this.diagnosisService.findCurrentNode(node.ParentId, this.nestedDataSource.data);
        if(fatherElement[0]) {
          fatherElement[0].expanded = true;
          fatherElement[0].hasChild = true;
          if(fatherElement[0].terminologyName != null || fatherElement[0].terminologyName != undefined) {
            fatherElement[0].children[0].children = resut;
            fatherElement[0].children[0].expanded = true;
            fatherElement[0].children[0].hasChild = true;
          } else
            fatherElement[0].children = resut;
        }
        this.refreshTreeData();
        this.colvisibility = false;
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
      });
    },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
  }

  editNode(nodeToBeEdited) {
    nodeToBeEdited.currentNode = this.currentNode;
    var obj = nodeToBeEdited.node as DiagnosisTreeData;
    this.diagnosisService.update(obj).then(data => {
      const fatherElement: DiagnosisTreeData = this.diagnosisService.findFatherNode(nodeToBeEdited.currentNode.id, this.nestedDataSource.data);
      let elementPosition: number;
      // nodeToBeEdited.node.nodeLevel = this.diagnosisService.findNodeMaxNodeLevel(this.nestedDataSource.data) + 1;
      nodeToBeEdited.node.id = nodeToBeEdited.currentNode.id;
      if(fatherElement[0]) {
        if(data != undefined) {
          nodeToBeEdited.node.expanded = (nodeToBeEdited.node.hasChild === undefined ? false : nodeToBeEdited.node.hasChild);
          nodeToBeEdited.node.hasChild = (nodeToBeEdited.node.hasChild === undefined ? false : nodeToBeEdited.node.hasChild);
          fatherElement[0].children[fatherElement[1]] = nodeToBeEdited.node;
        }
      } else {
        nodeToBeEdited.node.expanded = true;
        nodeToBeEdited.node.hasChild = true;
        elementPosition = this.diagnosisService.findPosition(nodeToBeEdited.currentNode.id, this.nestedDataSource.data);
        this.nestedDataSource.data[elementPosition] = nodeToBeEdited.node;
      }
      this.refreshTreeData();
      this.colvisibility = false;
      this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
    },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
  }


  changeState(node: DiagnosisTreeData) {
    if(node.expanded) {
      node.children = [];
      node.expanded = !node.expanded;
      this.refreshTreeData();
      return;
    }
    node.isLoading = true;
    this.refreshTreeData();
    var result;
    if (node.terminologyName == null)
      result = this.diagnosisService.GetChildByParentId(node.id);
    else
      result = this.diagnosisService.GetChildByTerminologyId(node.terminologyId);
    node.children = [];
    Promise.all([result]).then(data => {
      data[0].forEach(element => {
        node.children.push(element);
      });
      node.expanded = true;
      console.log(node);
      node.isLoading = false;
      this.refreshTreeData();
    });
  }

  deleteNode(nodeToBeDeleted: DiagnosisTreeData) {
    var deleteText = this.translationService.translate("Common.YouWantToDelete");
    const deletedElement: DiagnosisTreeData = this.diagnosisService.findFatherNode(nodeToBeDeleted.id, this.nestedDataSource.data);
    let elementPosition: number;
    Swal.fire({
      title: 'Warning',
      text: deleteText + nodeToBeDeleted.name + '?',
      icon: 'question',
      cancelButtonText: "<label>Cancel</label>",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        this.diagnosisService.remove(nodeToBeDeleted.id).then(() => {
          if(deletedElement[0]) {
            deletedElement[0].children.splice(deletedElement[1], 1);
          } else {
            elementPosition = this.diagnosisService.findPosition(nodeToBeDeleted.id, this.nestedDataSource.data);
            this.nestedDataSource.data.splice(elementPosition, 1);
          }
          this.refreshTreeData();
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.DiagnosisRecordDeleted"));
        });
      }
    });
  }

}

