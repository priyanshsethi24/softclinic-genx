import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { of as observableOf } from 'rxjs';
import { NestedTreeControl } from '@angular/cdk/tree';
import Swal from 'sweetalert2';
import { DwdActivityTreeData } from '../../../models/dwb-landing-screen-model';
import { ResourceTranslationService } from 'pck-general-components';

@Component({
  selector: 'cpoe-dwb-activities',
  templateUrl: './dwb-activities.component.html',
  styleUrls: ['./dwb-activities.component.scss']
})
export class DwbActivitiesComponent implements OnInit {
  // @Input()
  // public patientorderdetail: PatientorderdetailsComponent;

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

  public staticdata: DwdActivityTreeData[] = [
    {
      // name: 'My Appointments',
      name: this.labelAppointment = this.translationService.translate("DWB.MyAppointments"),
      id: '1',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      name: this.translationService.translate("AdmissionList.Admission"),
      id: '5',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      name: this.translationService.translate("DWB.DischargePatient"),
      id: '3',
      children: [],
      hasChild: true,
      expanded: false
    },
    {
      // name: 'Unsigned Notes',
      name: this.unsignedNotes = this.translationService.translate("DWB.UnsignedNotes"),
      id: '2',
      children: [],
      hasChild: true,
      expanded: false
    },
    // {
    //   // name: 'Allerts',
    //   name: this.allerts = this.translationService.translate("DWB.Alerts"),
    //   id: '3',
    //   children: [],
    //   hasChild: true,
    //   expanded: false
    // },
    {
      // name: 'Schedule Appointment',
      name: this.scheduleAppointment = this.translationService.translate("DWB.ScheduleAppointment"),
      id: '4',
      children: [],
      hasChild: true,
      expanded: false
    },

    // {
    //   // name: 'My Surgeries',
    //   name: this.mySurgeries = this.translationService.translate("DWB.MySurgeries"),
    //   id: '1',
    //   children: [],
    //   hasChild: true,
    //   expanded: false
    // }, {
    //   // name: 'Pending Authorization',
    //   name: this.pendingAuthorization = this.translationService.translate("DWB.PendingAuthorization"),
    //   id: '2',
    //   children: [],
    //   hasChild: true,
    //   expanded: false
    // },
    // {
    //   // name: 'Pending Cosign Orders',
    //   name: this.pendingCosignOrders = this.translationService.translate("DWB.PendingCosignOrders"),
    //   id: '3',
    //   children: [],
    //   hasChild: true,
    //   expanded: false
    // },
    // {
    //   // name: 'Pending Verification',
    //   name: this.pendingVerification = this.translationService.translate("DWB.PendingVerification"),
    //   id: '4',
    //   children: [],
    //   hasChild: true,
    //   expanded: false
    // },

    // {
    //   // name: 'Patients Referrals',
    //   name: this.patientsReferrals = this.translationService.translate("DWB.PatientsReferrals"),
    //   id: '6',
    //   children: [],
    //   hasChild: true,
    //   expanded: false
    // },
    // {
    //   // name: 'Pending Insurance Authorizations',
    //   name: this.pendingInsuranceAuthorizations = this.translationService.translate("DWB.PendingInsuranceAuthorizations"),
    //   id: '7',
    //   children: [],
    //   hasChild: true,
    //   expanded: false
    // },
    // {
    //   // name: 'Request for Admission',
    //   name: this.requestforAdmission = this.translationService.translate("DWB.RequestforAdmission"),
    //   id: '9',
    //   children: [],
    //   hasChild: true,
    //   expanded: false
    // },


  ];
  step = 1;

  constructor(
    public translationService: ResourceTranslationService,
  ) { }

  ngOnInit() {
    this.bindData();
  }
  bindData() {
    this.nestedTreeControl = new NestedTreeControl<DwdActivityTreeData>(this._getChildren);
    this.nestedDataSource = new MatTreeNestedDataSource();
    this.nestedDataSource.data = this.staticdata;
  }
  private _getChildren = (node: DwdActivityTreeData) => observableOf(node.children);
  hasNestedChild = (_: number, nodeData: DwdActivityTreeData) => (nodeData.children && nodeData.children.length) > 0;

  changeState(node: DwdActivityTreeData) {
    if (node.expanded) {
      node.children = [];
      node.expanded = !node.expanded;
      this.refreshTreeData();
      return;
    }
    node.isLoading = true;
    this.refreshTreeData();
    if (node.id === '1') {
      // var result = [
      //   {
      //     name: 'Medications (' + this.patientorderdetail.medicationCount + ')',
      //     id: 'Medications',
      //     children: [],
      //     hasChild: this.patientorderdetail.medicationCount > 0 ? true : false,
      //     expanded: false
      //   },
      //   {
      //     name: 'Lab (' + this.patientorderdetail.labCount + ')',
      //     id: 'Lab',
      //     children: [],
      //     // hasChild: this.patientorderdetail.labCount > 0 ? true : false,
      //     hasChild: false,
      //     expanded: false
      //   },
      //   {
      //     name: 'Radiology (' + this.patientorderdetail.radiologyCount + ')',
      //     id: 'Radiology',
      //     children: [],
      //     hasChild: this.patientorderdetail.radiologyCount > 0 ? true : false,
      //     expanded: false
      //   },
      //   {
      //     name: 'Consumable (' + this.patientorderdetail.consumableCount + ')',
      //     id: 'Consumable',
      //     children: [],
      //     // hasChild: this.patientorderdetail.labCount > 0 ? true : false,
      //     hasChild: false,
      //     expanded: false
      //   },
      // ];
      // node.children = [];
      // Promise.all([result]).then(data => {
      //   data[0].forEach(element => {
      //     node.children.push(element);
      //   });
      //   node.expanded = true;
      //   console.log(node);
      //   node.isLoading = false;
      //   this.refreshTreeData();
      // })
    }
    else if (node.id === 'Medications') {
      // let result: any = this.patientorderdetail.getMedicationRecord();
      // node.children = [];
      // Promise.all([result]).then(data => {
      //   data[0].forEach(element => {
      //     node.children.push(element);
      //   });
      //   node.expanded = true;
      //   console.log(node);
      //   node.isLoading = false;
      //   this.refreshTreeData();
      // })
    }
    // else if(node.id === 'Lab') {
    //   let result: any = this.patientorderdetail.getlabRecord();
    //   node.children = [];
    //   Promise.all([result]).then(data => {
    //     data[0].forEach(element => {
    //       node.children.push(element);
    //     });
    //     node.expanded = true;
    //     console.log(node);
    //     node.isLoading = false;
    //     this.refreshTreeData();
    //   })
    // }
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
