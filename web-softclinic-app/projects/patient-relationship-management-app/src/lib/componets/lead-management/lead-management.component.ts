import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Filter } from 'pck-general-components';
import { LeadService } from '../../services/lead.service';
import { LeadModel, LeadMetricsModel, LeadFollowUpModel } from '../../models/lead.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-lead-management',
  templateUrl: './lead-management.component.html',
  styleUrls: ['./lead-management.component.scss'],
})
export class LeadManagementComponent implements OnInit {
  leads: LeadModel[] = [];
  metrics: LeadMetricsModel = {};
  totalCount = 0;
  page = 1;
  pageSize = 20;
  isLoading = false;

  filterForm = new FormGroup({
    LeadStage: new FormControl(''),
    LeadSource: new FormControl(''),
    Priority: new FormControl(''),
  });
  filterStage = '';
  filterSource = '';
  filterPriority = '';

  showForm = false;
  editingId: string | null = null;
  formData: LeadModel = {};

  selectedLead: LeadModel | null = null;
  newFollowUpType = 'CALL';
  newFollowUpNotes = '';

  stageOptions = [
    { id: '', displayName: 'All Stages' },
    { id: 'NEW', displayName: 'New' },
    { id: 'CONTACTED', displayName: 'Contacted' },
    { id: 'QUALIFIED', displayName: 'Qualified' },
    { id: 'CONVERTED', displayName: 'Converted' },
    { id: 'LOST', displayName: 'Lost' },
  ];

  sourceOptions = [
    { id: '', displayName: 'All Sources' },
    { id: 'WEBSITE', displayName: 'Website' },
    { id: 'CALL_CENTER', displayName: 'Call Center' },
    { id: 'WALK_IN', displayName: 'Walk-in' },
    { id: 'DOCTOR_REFERRAL', displayName: 'Doctor Referral' },
    { id: 'INSURANCE_REFERRAL', displayName: 'Insurance Referral' },
    { id: 'CORPORATE_REFERRAL', displayName: 'Corporate Referral' },
    { id: 'SOCIAL_MEDIA', displayName: 'Social Media' },
    { id: 'OTHER', displayName: 'Other' },
  ];

  priorityOptions = [
    { id: '', displayName: 'All Priorities' },
    { id: 'LOW', displayName: 'Low' },
    { id: 'MEDIUM', displayName: 'Medium' },
    { id: 'HIGH', displayName: 'High' },
    { id: 'URGENT', displayName: 'Urgent' },
  ];

  constructor(private leadService: LeadService) {}

  ngOnInit() {
    this.loadLeads();
    this.loadMetrics();
  }

  loadLeads() {
    this.isLoading = true;
    const filter = new Filter(this.page, this.pageSize);
    const options: any = {};
    if (this.filterStage) options.leadStage = this.filterStage;
    if (this.filterSource) options.leadSource = this.filterSource;
    if (this.filterPriority) options.priority = this.filterPriority;

    this.leadService.getLeads(filter, options).then(
      (res) => {
        this.leads = res.body || [];
        this.totalCount = parseInt(res.headers?.get('TotalCount') || '0', 10);
        this.isLoading = false;
      },
      () => { this.leads = []; this.isLoading = false; }
    );
  }

  loadMetrics() {
    this.leadService.getMetrics().then(
      (m) => { this.metrics = m || {}; },
      () => { this.metrics = {}; }
    );
  }

  onStageChange(v: string) { this.filterStage = v || ''; this.page = 1; this.loadLeads(); }
  onSourceChange(v: string) { this.filterSource = v || ''; this.page = 1; this.loadLeads(); }
  onPriorityChange(v: string) { this.filterPriority = v || ''; this.page = 1; this.loadLeads(); }

  openCreate() {
    this.editingId = null;
    this.formData = { leadSource: 'WEBSITE', priority: 'MEDIUM' };
    this.showForm = true;
  }

  openEdit(item: LeadModel) {
    this.editingId = item.id || null;
    this.formData = { ...item };
    this.showForm = true;
  }

  closeForm() { this.showForm = false; this.formData = {}; this.editingId = null; }

  saveLead() {
    if (!this.formData.firstName || !this.formData.leadSource) {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'First Name and Lead Source are required.' });
      return;
    }
    const promise = this.editingId
      ? this.leadService.updateLead(this.editingId, this.formData)
      : this.leadService.createLead(this.formData);

    promise.then(
      () => { Swal.fire({ icon: 'success', title: 'Saved', timer: 1500, showConfirmButton: false }); this.closeForm(); this.loadLeads(); this.loadMetrics(); },
      (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Save failed.' })
    );
  }

  deleteLead(id: string) {
    Swal.fire({ title: 'Delete?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete' }).then((r) => {
      if (r.isConfirmed) {
        this.leadService.deleteLead(id).then(() => { this.loadLeads(); this.loadMetrics(); });
      }
    });
  }

  viewDetail(item: LeadModel) {
    this.leadService.getLeadById(item.id!).then(
      (detail) => { this.selectedLead = detail; },
      () => { this.selectedLead = item; }
    );
  }

  closeDetail() { this.selectedLead = null; }

  convertLead() {
    if (!this.selectedLead?.id) return;
    Swal.fire({ title: 'Convert Lead', text: 'Enter Patient ID to link:', input: 'text', showCancelButton: true }).then((r) => {
      if (r.isConfirmed && r.value) {
        this.leadService.convertLead(this.selectedLead!.id!, r.value).then(
          (updated) => { this.selectedLead = updated; this.loadLeads(); this.loadMetrics(); },
          (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error || 'Conversion failed.' })
        );
      }
    });
  }

  markLost() {
    if (!this.selectedLead?.id) return;
    Swal.fire({ title: 'Mark as Lost', text: 'Enter reason:', input: 'text', showCancelButton: true }).then((r) => {
      if (r.isConfirmed) {
        this.leadService.markLost(this.selectedLead!.id!, r.value || '').then(
          (updated) => { this.selectedLead = updated; this.loadLeads(); this.loadMetrics(); },
          (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error || 'Failed.' })
        );
      }
    });
  }

  addFollowUp() {
    if (!this.selectedLead?.id || !this.newFollowUpType) return;
    this.leadService.addFollowUp(this.selectedLead.id, {
      followUpType: this.newFollowUpType,
      followUpAt: new Date().toISOString(),
      notes: this.newFollowUpNotes,
    }).then(
      (fu) => {
        this.selectedLead!.followUps = this.selectedLead!.followUps || [];
        this.selectedLead!.followUps.unshift(fu);
        this.newFollowUpNotes = '';
      },
      (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Failed.' })
    );
  }

  getStageClass(stage: string): string {
    switch ((stage || '').toUpperCase()) {
      case 'NEW': return 'badge-info';
      case 'CONTACTED': return 'badge-primary';
      case 'QUALIFIED': return 'badge-warning';
      case 'CONVERTED': return 'badge-success';
      case 'LOST': return 'badge-danger';
      default: return 'badge-secondary';
    }
  }

  onPageChange(p: number) { this.page = p; this.loadLeads(); }
  get totalPages(): number { return Math.max(1, Math.ceil(this.totalCount / this.pageSize)); }
}
