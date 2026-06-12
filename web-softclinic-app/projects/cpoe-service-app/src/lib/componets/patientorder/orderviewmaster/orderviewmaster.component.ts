import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { of as observableOf } from 'rxjs';
import { NestedTreeControl } from '@angular/cdk/tree';
import Swal from 'sweetalert2';
import { OrderViewerTreeData } from '../../../models/ordermaster-model';
import { PatientorderdetailsComponent } from '../patientorderdetails/patientorderdetails.component';
import { ResourceTranslationService } from 'pck-general-components';
import { MatTreeNestedDataSource } from '@angular/material/tree';

@Component({
  selector: 'cpoe-orderviewmaster',
  templateUrl: './orderviewmaster.component.html',
  styleUrls: ['./orderviewmaster.component.scss']
})

export class OrderviewmasterComponent implements OnInit {
  @Output() onMedicationExpand = new EventEmitter<any>();

  medicationCount = 0;
  labCount = 0;
  consumableCount = 0;
  radiologyCount = 0;
  medicationdata = [];
  Order: string = "";
  Plans: string = "";
  OrderHistory: string = "";
  nestedTreeControl: NestedTreeControl<OrderViewerTreeData>;
  nestedDataSource: MatTreeNestedDataSource<OrderViewerTreeData>;
  staticdata: OrderViewerTreeData[] = [
    {
      name: this.Order = this.translationService.translate("LabOrderdetails.Order"),
      id: '1',
      children: [],
      hasChild: true,
      expanded: false
    }, {
      name: this.OrderHistory = this.translationService.translate("LabOrderdetails.OrderHistory"),
      id: '2',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      name: this.Plans = this.translationService.translate("LabOrderdetails.Plans"),
      id: '3',
      children: [],
      hasChild: true,
      expanded: false
    },
  ];
  step = 1;




  constructor(
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit() {
    this.nestedTreeControl = new NestedTreeControl<OrderViewerTreeData>(this._getChildren);
    this.nestedDataSource = new MatTreeNestedDataSource();
    this.nestedDataSource.data = this.staticdata;
  }

  private _getChildren = (node: OrderViewerTreeData) => observableOf(node.children);
  hasNestedChild = (_: number, nodeData: OrderViewerTreeData) => (nodeData.children && nodeData.children.length) > 0;

  changeState(node: OrderViewerTreeData) {
    if(node.expanded) {
      node.children = [];
      node.expanded = !node.expanded;
      this.refreshTreeData();
      return;
    }
    node.isLoading = true;
    this.refreshTreeData();
    if(node.id === '1') {
      var result = [
        {
          name: 'Medications (' + this.medicationCount + ')',
          id: 'Medications',
          children: [],
          hasChild: this.medicationCount > 0 ? true : false,
          expanded: false
        },
        {
          name: 'Lab (' + this.labCount + ')',
          id: 'Lab',
          children: [],
          hasChild: false,
          expanded: false
        },
        {
          name: 'Radiology (' + this.radiologyCount + ')',
          id: 'Radiology',
          children: [],
          hasChild: this.radiologyCount > 0 ? true : false,
          expanded: false
        },
        {
          name: 'Consumable (' + this.consumableCount + ')',
          id: 'Consumable',
          children: [],
          hasChild: false,
          expanded: false
        },
      ];
      node.children = [];
      Promise.all([result]).then(data => {
        data[0].forEach(element => {
          node.children.push(element);
        });
        node.expanded = true;
        console.log(node);
        node.isLoading = false;
        this.refreshTreeData();
      })
    }
    else if(node.id === 'Medications') {
      this.onMedicationExpand.emit();
      let result: any = this.medicationdata;
      node.children = [];
      Promise.all([result]).then(data => {
        data[0].forEach(element => {
          node.children.push(element);
        });
        node.expanded = true;
        console.log(node);
        node.isLoading = false;
        this.refreshTreeData();
      })
    }
  }

  refreshTreeData() {
    const data = this.nestedDataSource.data;
    this.nestedDataSource.data = null;
    this.nestedDataSource.data = data;
  }

  setStep(index: number) {
    this.step = index;
  }
}
