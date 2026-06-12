import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { of as observableOf } from 'rxjs';
import { NestedTreeControl } from '@angular/cdk/tree';
import Swal from 'sweetalert2';
import { DwdActivityTreeData } from '../../../models/dwb-landing-screen-model';
import { MedicationsComponent } from '../portlets/medications/medications.component';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-soap-notes-activity',
  templateUrl: './soap-notes-activity.component.html',
  styleUrls: ['./soap-notes-activity.component.scss']
})
export class SoapNotesActivityComponent implements OnInit {
  @Output() OnSelectClick: EventEmitter<{ node: DwdActivityTreeData }> = new EventEmitter();
  nestedTreeControl: NestedTreeControl<DwdActivityTreeData>;
  nestedDataSource: MatTreeNestedDataSource<DwdActivityTreeData>;
  chiefComplaints: string = "";
  documents: string = "";
  vitalSigns: string = "";
  diagnosisOrProblemList: string = "";
  labs: string = "";
  imaging: string = "";
  medications: string = "";
  histories: string = "";
  intakeandOutput: string = "";
  subjectiveHOPI: string = "";
  reviewOfSystems: string = "";
  objectivePhysicalEaminination: string = "";
  assesementandPlan: string = "";
  staticdata: DwdActivityTreeData[] = [
    {
      // name: 'Chief Complaints(s)',
      name: this.chiefComplaints = this.translationService.translate("DWB.ChiefComplaints"),
      id: '1',
      children: [],
      hasChild: true,
      expanded: false
    }, {
      // name: 'Documents',
      name: this.documents = this.translationService.translate("DWB.Documents"),
      id: '2',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Vital Signs',
      name: this.vitalSigns = this.translationService.translate("DWB.VitalSigns"),
      id: '3',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Diagnosis Or Problem List',
      name: this.diagnosisOrProblemList = this.translationService.translate("DWB.DiagnosisOrProblemList"),
      id: '4',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Labs',
      name: this.labs = this.translationService.translate("DWB.Labs"),
      id: '5',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Imaging',
      name: this.imaging = this.translationService.translate("DWB.Imaging"),
      id: '6',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Medications',
      name: this.medications = this.translationService.translate("DWB.Medications"),
      id: '7',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Histories',
      name: this.histories = this.translationService.translate("DWB.Histories"),
      id: '8',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Intake and Output',
      name: this.intakeandOutput = this.translationService.translate("DWB.IntakeandOutput"),
      id: '9',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Subjective/HOPI',
      name: this.subjectiveHOPI = this.translationService.translate("DWB.SubjectiveHOPI"),
      id: '10',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Review Of Systems',
      name: this.reviewOfSystems = this.translationService.translate("DWB.ReviewOfSystems"),
      id: '11',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Objective/Physical Examinination',
      name: this.objectivePhysicalEaminination = this.translationService.translate("DWB.ObjectivePhysicalExaminination"),
      id: '12',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Assesement and Plan',
      name: this.assesementandPlan = this.translationService.translate("DWB.AssesementandPlan"),
      id: '13',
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
    this.nestedTreeControl = new NestedTreeControl<DwdActivityTreeData>(this._getChildren);
    this.nestedDataSource = new MatTreeNestedDataSource();
    this.nestedDataSource.data = this.staticdata;
  }

  private _getChildren = (node: DwdActivityTreeData) => observableOf(node.children);
  hasNestedChild = (_: number, nodeData: DwdActivityTreeData) => (nodeData.children && nodeData.children.length) > 0;

  changeState(node: DwdActivityTreeData) {
    this.OnSelectClick.emit({ node: node });
    // if(node.id === '1') {
    // }
    // else if(node.id === 'Medications') {
    // }
    // else if(node.id === 'Lab') {
    // }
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
