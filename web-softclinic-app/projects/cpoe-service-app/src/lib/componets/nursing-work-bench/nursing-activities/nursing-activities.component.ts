import { NestedTreeControl } from '@angular/cdk/tree';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { ResourceTranslationService } from 'pck-general-components';
import { DwdActivityTreeData } from '../../../models/dwb-landing-screen-model';
import { of as observableOf } from 'rxjs';

@Component({
  selector: 'cpoe-nursing-activities',
  templateUrl: './nursing-activities.component.html',
  styleUrls: ['./nursing-activities.component.scss']
})
export class NursingActivitiesComponent implements OnInit {
  nestedTreeControl: NestedTreeControl<DwdActivityTreeData>;
  nestedDataSource: MatTreeNestedDataSource<DwdActivityTreeData>;
  mySurgeries: string = "";
  pendingAuthorization: string = "";
  pendingCosignOrders: string = "";
  pendingVerification: string = "";
  unsignedNotes: string = "";
  patientsReferrals: string = "";
  pendingInsuranceAuthorizations: string = "";
  allerts: string = "";
  requestforAdmission: string = "";
  scheduleAppointment: string = "";
  labelAppointment: string = "";
  labelUnsignedNotes: string = "";
  labelAllerts: string = "";
  labelScheduleAppointment: string = "";

  @Output() OnSelectClick = new EventEmitter();
  constructor(public translationService: ResourceTranslationService,) { }


  ngOnInit(): void {
    this.bindData();
  }

  bindData() {
    this.nestedTreeControl = new NestedTreeControl<DwdActivityTreeData>(this._getChildren);
    this.nestedDataSource = new MatTreeNestedDataSource();
    this.nestedDataSource.data = this.staticdata;
  }
  public staticdata: DwdActivityTreeData[] = [
    {
      name: this.labelAppointment = this.translationService.translate("NursingWorkBench.OutPatient"),
      id: '1',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      name: this.translationService.translate("NursingWorkBench.InPatient"),
      id: '2',
      children: [],
      hasChild: true,
      expanded: false
    }
  ];
  step = 1;

  private _getChildren = (node: DwdActivityTreeData) => observableOf(node.children);
  hasNestedChild = (_: number, nodeData: DwdActivityTreeData) => (nodeData.children && nodeData.children.length) > 0;

  changeState(node: DwdActivityTreeData) {
    if(node.expanded) {
      node.children = [];
      node.expanded = !node.expanded;
      this.refreshTreeData();
      return;
    }
    node.isLoading = true;
    this.refreshTreeData();
    if(node.id === '1') {
    }
    else if(node.id === 'Medications') {
    }
    this.OnSelectClick.emit(node.id);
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
