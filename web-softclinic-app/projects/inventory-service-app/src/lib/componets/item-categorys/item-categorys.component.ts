import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { CommonMethod, FormValidationService, ResourceTranslationService } from 'pck-general-components';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { ItemcategoryModel, ItemCategoryTreeData } from '../../models/itemcategory-model';
import { ItemcategoryService } from '../../services/itemcategory-service';
import { Router } from '@angular/router';
import { of as observableOf } from 'rxjs';
import { NestedTreeControl } from '@angular/cdk/tree';
import Swal from 'sweetalert2';
import { SwalLoaderUtility } from '../../utilities/swal-loader-utility';
import { RejectedResponse } from 'pck-api';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ItemCategoryUOMAccountModel } from '../../models/itemcategoryuomaccount-model';
import { ItemCategorysDetailComponent } from './item-categorys-detail.component';

@Component({
  selector: 'invt-item-categorys',
  templateUrl: './item-categorys.component.html',
  styleUrls: ['./item-categorys.component.scss']
})
export class ItemCategorysComponent implements OnInit {
  @ViewChild('ItemCategoryDetail', { static: false })
  public ItemCategoryDetailComponent: ItemCategorysDetailComponent;

  currentNode: ItemCategoryTreeData;
  item1: ItemcategoryModel = new ItemcategoryModel();
  nestedTreeControl: NestedTreeControl<ItemCategoryTreeData>;
  nestedDataSource: MatTreeNestedDataSource<ItemCategoryTreeData>;
  colvisibility: boolean = false;
  submitted = false;

  formGroup = new FormGroup({
    Code: new FormControl("", Validators.required),
    Name: new FormControl("", Validators.required),
    IsReadOnly: new FormControl(""),
    ParentId: new FormControl(null),
    ItemTypeId: new FormControl(null),
    Status: new FormControl(null),
    itemcategoryuomaccount: new FormGroup({
      InventoryMaintained: new FormControl(null),
      BatchTracked: new FormControl(null),
      Kit: new FormControl(null),
      Serialized: new FormControl(null),
      SerialNumberAutoGeneration: new FormControl(null),
      BaseUomCode: new FormControl(null),
      TrackUomCode: new FormControl(null),
      SalesUomCode: new FormControl(null),
      PurchaseUomCode: new FormControl(null),
      SalesAccountCode: new FormControl(null),
      PurchaseAccountCode: new FormControl(null),
      StockAccountCode: new FormControl(null),
      CostSalesAccountCode: new FormControl(null),
      DefaultMarkUpPercentage: new FormControl(null),
      DefaultPricingMethod: new FormControl(null),
      ExpiryPeriod: new FormControl(null),
      ShelfLifeLimitPercentage: new FormControl(null),
      Isdefault: new FormControl(null),
    })
  });

  itemCategoryUOMAccountformGroup: FormGroup;

  constructor(private itemcategoryService: ItemcategoryService,
    private formValidationService: FormValidationService,
    public translationService: ResourceTranslationService,
    private commonMethod: CommonMethod) {
  }

  ngOnInit() {
    this.bindFormGroup();
    this.nestedTreeControl = new NestedTreeControl<ItemCategoryTreeData>(this._getChildren);
    this.nestedDataSource = new MatTreeNestedDataSource();
    this.itemcategoryService.GetAllItemCategoryList().then(data => {
        for (let i = 0; i < data.length; i++) {
          if (data[i].children == null)
            data[i].children = [];
        }
        this.nestedDataSource.data = data;
    });
  }

  bindFormGroup() {
    this.itemCategoryUOMAccountformGroup = this.formGroup.get("itemcategoryuomaccount") as FormGroup;
  }

  private _getChildren = (node: ItemCategoryTreeData) => observableOf(node.children);
  hasNestedChild = (_: number, nodeData: ItemCategoryTreeData) => (nodeData.children && nodeData.children.length) > 0;

  refreshTreeData() {
    const data = this.nestedDataSource.data;
    this.nestedDataSource.data = null;
    this.nestedDataSource.data = data;
  }

  AddParentNode(node: ItemCategoryTreeData) {
    node.id = '00000000-0000-0000-0000-000000000000';
    node.tenantId = this.commonMethod.getTokenValue("TenantId");

    this.itemcategoryService.create(node).then(data => {
      if (data.status == "Active")
        data.status = "ACTIVE";
      else
        data.status = "INACTIVE";

      this.nestedDataSource.data.push(data);
      this.refreshTreeData();
      this.colvisibility = false;
      this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
    },
      (rejected: RejectedResponse) => {
        const button = document.activeElement;
        (button as HTMLElement).removeAttribute('disabled');
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
      });
  }

  AddNewNode(currentNode?) {
    if (this.ItemCategoryDetailComponent)
      this.ItemCategoryDetailComponent.clearFormGroup();

    this.cancelNode();
    setTimeout(() => {
      this.bindFormGroup();
      this.currentNode = new ItemcategoryModel();
      this.currentNode.id = '00000000-0000-0000-0000-000000000000';

      let model = new ItemcategoryModel();
      this.currentNode.itemcategoryuomaccount = new ItemCategoryUOMAccountModel();

      if (this.currentNode.id == "00000000-0000-0000-0000-000000000000" || this.currentNode.id == undefined)
        this.currentNode.status = "ACTIVE";

      if(currentNode) {
        model.parentName = currentNode.name;
        model.parentId = currentNode.id;
        model.IsReadOnly = true;
        model.status = "ACTIVE";
        model.itemcategoryuomaccount = new ItemCategoryUOMAccountModel();
        this.currentNode = model;
        if(this.ItemCategoryDetailComponent) {
          this.ItemCategoryDetailComponent.RefreshUomAccountCheckbox(model.itemcategoryuomaccount);
        }
      }
      this.colvisibility = true;
    }, 100);
  }

  EditNewNode(currentNode) {
    this.cancelNode();

    setTimeout(() => {
      let model = new ItemcategoryModel();
      model.itemType = currentNode.itemType;
      model.parentId = currentNode.parentId;
      model.groups = currentNode.groups;
      model.name = currentNode.name;
      model.displayName = currentNode.displayName;
      model.code = currentNode.code;
      model.id = currentNode.id;
      model.status = currentNode.status;
      model.nodeLevel = currentNode.nodeLevel;
      model.hasChild = currentNode.hasChild;

      model.itemcategoryuomaccount = new ItemCategoryUOMAccountModel();

      this.itemcategoryService.getitemcategoryUOMAccount(currentNode.id).then(data => {
          if (data != null) {
            model.itemcategoryuomaccount.id = data['id'];
            model.itemcategoryuomaccount.itemCategoryCode = data['itemCategoryCode'];
            model.itemcategoryuomaccount.inventoryMaintained = data['inventoryMaintained'];
            model.itemcategoryuomaccount.batchTracked = data['batchTracked'];
            model.itemcategoryuomaccount.kit = data['kit'];
            model.itemcategoryuomaccount.serialized = data['serialized'];
            model.itemcategoryuomaccount.serialNumberAutoGeneration = data['serialNumberAutoGeneration'];
            model.itemcategoryuomaccount.baseUomCode = data['baseUomCode'];
            model.itemcategoryuomaccount.trackUomCode = data['trackUomCode'];
            model.itemcategoryuomaccount.salesUomCode = data['salesUomCode'];
            model.itemcategoryuomaccount.purchaseUomCode = data['purchaseUomCode'];
            model.itemcategoryuomaccount.salesAccountCode = data['salesAccountCode'];
            model.itemcategoryuomaccount.purchaseAccountCode = data['purchaseAccountCode'];
            model.itemcategoryuomaccount.stockAccountCode = data['stockAccountCode'];
            model.itemcategoryuomaccount.costSalesAccountCode = data['costSalesAccountCode'];
            model.itemcategoryuomaccount.defaultMarkUpPercentage = data['defaultMarkUpPercentage'];
            model.itemcategoryuomaccount.expiryPeriod = data['expiryPeriod'];
            model.itemcategoryuomaccount.shelfLifeLimitPercentage = data['shelfLifeLimitPercentage'];
            model.itemcategoryuomaccount.defaultPricingMethod = data['defaultPricingMethod'];

            this.ItemCategoryDetailComponent.RefreshUomAccountCheckbox(model.itemcategoryuomaccount);
        }
        });

      const fatherElement: ItemCategoryTreeData = this.itemcategoryService.findFatherNode(currentNode.id, this.nestedDataSource.data);
      if(fatherElement[0]) {
        model.parentId = fatherElement[0].id;
        model.parentName = fatherElement[0].name;
      }
      model.IsReadOnly = true;
      this.currentNode = model;
      this.colvisibility = true;
    }, 100);
  }

  addChildNode(childrenNodeData) {
    childrenNodeData.node.nodeLevel = this.itemcategoryService.findNodeMaxNodeLevel(this.nestedDataSource.data) + 1;
    var node = childrenNodeData.node as ItemCategoryTreeData;
    node.id = '00000000-0000-0000-0000-000000000000';
    node.tenantId = this.commonMethod.getTokenValue("TenantId");
    this.itemcategoryService.create(node).then(() => {
      this.itemcategoryService.GetChildByParentId(node.ParentId).then(resut => {
        const fatherElement: ItemCategoryTreeData = this.itemcategoryService.findCurrentNode(node.ParentId, this.nestedDataSource.data);
        if(fatherElement[0]) {
          fatherElement[0].expanded = true;
          fatherElement[0].hasChild = true;
          if(!resut[0].itemType) {
            resut[0].itemType = node.itemType;
          }
          fatherElement[0].children = resut;
        }
        this.refreshTreeData();
        this.colvisibility = false;
        this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.recordsave"));
      });
    },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
        const button = document.activeElement;
        (button as HTMLElement).removeAttribute('disabled');
      });
  }

  editNode(nodeToBeEdited) {
    nodeToBeEdited.currentNode = this.currentNode;
    var objDrug = nodeToBeEdited.node as ItemCategoryTreeData;
    this.itemcategoryService.update(objDrug).then(data => {
      const fatherElement: ItemCategoryTreeData = this.itemcategoryService.findFatherNode(nodeToBeEdited.currentNode.id, this.nestedDataSource.data);
      let elementPosition: number;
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
        elementPosition = this.itemcategoryService.findPosition(nodeToBeEdited.currentNode.id, this.nestedDataSource.data);
        this.nestedDataSource.data[elementPosition] = nodeToBeEdited.node;
      }
      this.refreshTreeData();
      this.colvisibility = false;
      this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.updated"));
    },
      (rejected: RejectedResponse) => {
        this.formValidationService.BindServerErrors(this.formGroup, rejected);
        const button = document.activeElement;
        (button as HTMLElement).removeAttribute('disabled');
      });
  }

  cancelNode() {
    this.refreshTreeData();
    this.colvisibility = false;
  }

  changeState(node: ItemCategoryTreeData) {
    if(node.expanded) {
      node.children = [];
      node.expanded = !node.expanded;
      this.refreshTreeData();
      return;
    }
    node.isLoading = true;
    this.refreshTreeData();
    var result = this.itemcategoryService.GetChildByParentId(node.id);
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

  deleteNode(nodeToBeDeleted: ItemCategoryTreeData) {
    var deleteText = this.translationService.translate("Common.YouWantToDelete");
    const deletedElement: ItemCategoryTreeData = this.itemcategoryService.findFatherNode(nodeToBeDeleted.id, this.nestedDataSource.data);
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
        this.itemcategoryService.remove(nodeToBeDeleted.id).then(() => {
          if(deletedElement[0]) {
            deletedElement[0].children.splice(deletedElement[1], 1);
          } else {
            elementPosition = this.itemcategoryService.findPosition(nodeToBeDeleted.id, this.nestedDataSource.data);
            this.nestedDataSource.data.splice(elementPosition, 1);
          }
          this.refreshTreeData();
          this.formValidationService.showSuccessToast(this.translationService.translate("showSuccessToast.ItemCategoryRecordDeleted"));
        });
      }
    });
  }

  @HostListener('document:keydown.alt.shift.a', ['$event'])
  handleAddShortcut(event: KeyboardEvent) {
    event.preventDefault();
    this.AddNewNode();
  }
}
