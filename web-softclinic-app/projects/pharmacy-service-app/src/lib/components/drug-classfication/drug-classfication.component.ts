import { animate } from '@angular/animations';

import { Component, OnInit, Input, EventEmitter, Output, ViewChild, ElementRef, HostListener } from '@angular/core';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { NestedTreeControl } from '@angular/cdk/tree';
import { of as observableOf } from 'rxjs';
import { TreeData, DrugClassficationModel } from '../../models/DrugClaassifcation-model';
import { TreeFunctionService } from '../../services/TreeFunctionService';
import { DrugClassficationService } from '../../services/drug-classfication-service';
import { FormValidationService, ResourceTranslationService, CommonDropdownModel } from 'pck-general-components';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { timeInterval } from 'rxjs/operators';
import { DrugClassficationDetailComponent } from './drug-classfication-detail.component';

@Component({
  selector: 'pharmacy-drug-classfication',
  templateUrl: './drug-classfication.component.html',
  styleUrls: ['./drug-classfication.component.css']
})

export class DrugClassficationComponent implements OnInit {
  @ViewChild('pharmacydrugclassficationdetail', { static: false })
  public DrugClassficationDetailComponent: DrugClassficationDetailComponent;

  submitted = false;
  currentNode: TreeData;
  item1: DrugClassficationModel = new DrugClassficationModel();
  nestedTreeControl: NestedTreeControl<TreeData>;
  nestedDataSource: MatTreeNestedDataSource<TreeData>;
  module: string = "DRUG_CLASSIFICATION";
  @ViewChild("mainclass", { static: true }) mainclass: ElementRef;
  classficationTypes: CommonDropdownModel[] = [];
  
  formGroup = new FormGroup({
    DrugClassficationName: new FormControl(null, Validators.pattern("^[a-zA-Z0-9 ]+$")),
    Code: new FormControl(null, Validators.required),
    Name: new FormControl("", [Validators.required]),
    IsReadOnly: new FormControl(""),
    DrugClassClassficationDescription: new FormControl("", Validators.pattern("^[a-zA-Z0-9 ]+$")),
    DrugclassificationType: new FormControl("", Validators.required),
    DrugClassficationParent: new FormControl(""),
    Status: new FormControl(null),
  });
  disablefield = false;
  colvisibility: boolean = false;

  constructor(private dataService: DrugClassficationService,
    public service: TreeFunctionService,
    public translationService: ResourceTranslationService,
    private formValidationService: FormValidationService,
    private router: Router) {
  }

  ngOnInit() {
    this.loadDataSource();
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.altKey && event.shiftKey && event.code === 'KeyA') {
      event.preventDefault();
      this.AddNewNode();
    }
  }

  loadDataSource() {
    this.nestedTreeControl = new NestedTreeControl<TreeData>(this._getChildren);
    this.nestedDataSource = new MatTreeNestedDataSource();
    this.dataService.fetch_Enum('ClassificationType').then((response) => {
      this.classficationTypes = response;
    });

    this.dataService.GetDrungClassficationList().then(
      data => {
        data.forEach(element => {
          element.classificationType = this.classficationTypes[element.classificationType].id;
        });
        this.nestedDataSource.data = data;
      }
    );
  }

  private _getChildren = (node: TreeData) => observableOf(node.children);
  hasNestedChild = (_: number, nodeData: TreeData) => (nodeData.children && nodeData.children.length) > 0;

  refreshTreeData() {
    const data = this.nestedDataSource.data;
    this.nestedDataSource.data = null;
    this.nestedDataSource.data = data;
    data.forEach(element => {
      this.bindClassificationTypeRecursive(element);
    });
  }

  bindClassificationTypeRecursive(element: TreeData) {
    if (this.classficationTypes[element.classificationType] != undefined && this.classficationTypes[element.classificationType] != null)
      element.classificationType = this.classficationTypes[element.classificationType].id;
    if(element.hasChild) {
      element.children.forEach(subElement => {
        this.bindClassificationTypeRecursive(subElement);
      });
    }
  }

  AddParentNode(node: TreeData) {
    node.id = '00000000-0000-0000-0000-000000000000';
    node.nodeLevel = 0;
    node.nodeLevel = this.setNodeLevel(node.classificationType);
    this.dataService.create(node).then(data => {
      this.nestedDataSource.data.push(data);
      this.refreshTreeData();
      this.colvisibility = false;
      this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
    }, (rejected: RejectedResponse) => {
      this.formValidationService.BindServerErrors(this.formGroup, rejected);
    });
  }

  AddNewNode(currentNode?) {
    this.cancelNode(currentNode);

    setTimeout(() => {
      this.currentNode = new DrugClassficationModel();

      this.formGroup.updateValueAndValidity();
      this.currentNode.id = '00000000-0000-0000-0000-000000000000';
      if(currentNode) {
        let model = new DrugClassficationModel();
        model.parentName = currentNode.name;
        model.parentId = currentNode.id;
        model.IsReadOnly = true;
        this.currentNode = model;

        if(currentNode.nodeLevel + 1 == 1) {
          this.disablefield = true;
          this.item1.status = "ACTIVE";
          model.classificationType = "DRUGGROUP";
        } else {
          this.disablefield = true;
          this.item1.status = "ACTIVE";
          model.classificationType = "DRUGSUBGROUP";
        }
      }
      if(currentNode == undefined) {
        this.disablefield = true;
        this.currentNode.classificationType = "BODYSYSTEMORGAN";
        this.currentNode.IsReadOnly = true;
      }
      this.colvisibility = true;

      window.scrollTo(0, 0);
      this.refreshTreeData();
    }, 100);
  }

  EditNewNode(currentNode) {
    var service = this.service;
    var data = this.nestedDataSource.data;

    this.cancelNode(currentNode);
    let model = new DrugClassficationModel();
    this.formGroup.updateValueAndValidity();
    model.tenantId = currentNode.tenantId;
    model.classificationType = currentNode.classificationType;
    model.classificationDescription = currentNode.classificationDescription;
    model.name = currentNode.name;
    model.displayName = currentNode.displayName;
    model.code = currentNode.code;
    model.id = currentNode.id;
    model.status = currentNode.status;
    model.nodeLevel = currentNode.nodeLevel;
    model.hasChild = currentNode.hasChild;
    this.disablefield = true;
    const fatherElement: TreeData = service.findFatherNode(currentNode.id, data);
    if(fatherElement[0]) {
      model.parentId = fatherElement[0].id;
      model.parentName = fatherElement[0].name;
    }
    model.IsReadOnly = true;

    this.currentNode = model;
    this.colvisibility = true;

    window.scrollTo(0, 0);
  }

  addChildNode(childrenNodeData) {
    childrenNodeData.node.nodeLevel = this.service.findNodeMaxNodeLevel(this.nestedDataSource.data) + 1;

    var node = childrenNodeData.node as TreeData;
    node.id = '00000000-0000-0000-0000-000000000000';
    if(node.ParentId === undefined) {
      node.ParentId = '00000000-0000-0000-0000-000000000000';
      node.nodeLevel = 0;
    }
    node.nodeLevel = this.setNodeLevel(node.classificationType);
    this.dataService.create(node).then(data => {
      this.dataService.GetChildByParentId(node.ParentId).then(resut => {
        const fatherElement: TreeData = this.service.findCurrentNode(node.ParentId, this.nestedDataSource.data);
        if(fatherElement[0]) {
          fatherElement[0].expanded = true;
          fatherElement[0].hasChild = true;
          fatherElement[0].children = resut;
        }
        if(node.nodeLevel === 0) {
          this.nestedDataSource.data.push(data);
        }
        this.colvisibility = false;
        this.formValidationService.showSuccessToast(this.translationService.translate("Common.SaveMsg"));
        this.refreshTreeData();
      });
    }, (rejected: RejectedResponse) => {
      this.formValidationService.BindServerErrors(this.formGroup, rejected);
    });
  }

  editNode(nodeToBeEdited) {
    nodeToBeEdited.currentNode = this.currentNode;
    var objDrug = nodeToBeEdited.node as TreeData;
    this.dataService.update(objDrug).then(data => {
      const fatherElement: TreeData = this.service.findFatherNode(nodeToBeEdited.currentNode.id, this.nestedDataSource.data);
      let elementPosition: number;
      nodeToBeEdited.node.id = nodeToBeEdited.currentNode.id;

      if(fatherElement[0]) {
        nodeToBeEdited.node.expanded = (nodeToBeEdited.node.hasChild === undefined ? false : nodeToBeEdited.node.hasChild);
        nodeToBeEdited.node.hasChild = (nodeToBeEdited.node.hasChild === undefined ? false : nodeToBeEdited.node.hasChild);
        fatherElement[0].children[fatherElement[1]] = nodeToBeEdited.node;
      } else {
        nodeToBeEdited.node.expanded = true;
        if (!nodeToBeEdited.node.hasChild)
          nodeToBeEdited.node.hasChild = false;
        elementPosition = this.service.findPosition(nodeToBeEdited.currentNode.id, this.nestedDataSource.data);
        this.nestedDataSource.data[elementPosition] = nodeToBeEdited.node;
      }
      nodeToBeEdited.node.expanded = false;
      this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
      this.refreshTreeData();
      this.colvisibility = false;
    }, (rejected: RejectedResponse) => {
      this.formValidationService.BindServerErrors(this.formGroup, rejected);
    });
  }

  cancelNode(nodeToBeEdited) {
    this.refreshTreeData();
    this.colvisibility = false;
  }

  changeState(node: TreeData) {
    if(node.expanded) {
      node.children = [];
      node.expanded = !node.expanded;
      this.refreshTreeData();
      return;
    }
    node.isLoading = true;
    this.refreshTreeData();
    var result = this.dataService.GetChildByParentId(node.id);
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

  deleteNode(nodeToBeDeleted: TreeData) {
    var deleteText = this.translationService.translate("Common.YouWantToDelete");
    const deletedElement: TreeData = this.service.findFatherNode(nodeToBeDeleted.id, this.nestedDataSource.data);
    let elementPosition: number;
    Swal.fire({
      title: 'Warning',
      text: deleteText + nodeToBeDeleted.name + '?',
      icon: 'question',
      cancelButtonText: "Cancel",
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: "Ok",
    }).then((result) => {
      if(result.value) {
        this.dataService.remove(nodeToBeDeleted.id).then(data => {
          if (deletedElement[0]) {
            deletedElement[0].Children.splice(deletedElement[1], 1);
          } else {
            elementPosition = this.service.findPosition(nodeToBeDeleted.id, this.nestedDataSource.data);
            this.nestedDataSource.data.splice(elementPosition, 1);
          }
          this.refreshTreeData();
          this.formValidationService.showSuccessToast(this.translationService.translate("Common.UpdateMsg"));
        });
      }
    });
  }

  setNodeLevel(classification): any {
    if(classification === 1) {
      return 1;
    }
    else if(classification === 2) {
      return 2;
    } else if(classification === 0) {
      return 0;
    }
    else {
      return 0;
    }
  }
}
