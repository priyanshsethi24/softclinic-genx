import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Filter } from 'pck-general-components';
import { MembershipService } from '../../services/membership.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-membership-management',
  templateUrl: './membership-management.component.html',
  styleUrls: ['./membership-management.component.scss'],
})
export class MembershipManagementComponent implements OnInit {
  // Plans tab
  plans: any[] = [];
  totalCount = 0;
  page = 1;
  pageSize = 20;
  isLoading = false;

  // Patient memberships tab
  patientMemberships: any[] = [];
  pmTotalCount = 0;
  pmPage = 1;
  pmIsLoading = false;

  activeTab: 'plans' | 'enrollments' = 'plans';

  filterForm = new FormGroup({
    PlanType: new FormControl(''),
    Status: new FormControl(''),
  });
  filterPlanType = '';
  filterStatus = '';

  showForm = false;
  editingId: string | null = null;
  formData: any = {};

  planTypeOptions = [
    { id: '', displayName: 'All Types' },
    { id: 'BASIC', displayName: 'Basic' },
    { id: 'SILVER', displayName: 'Silver' },
    { id: 'GOLD', displayName: 'Gold' },
    { id: 'PLATINUM', displayName: 'Platinum' },
  ];

  statusOptions = [
    { id: '', displayName: 'All Statuses' },
    { id: 'true', displayName: 'Active' },
    { id: 'false', displayName: 'Inactive' },
  ];

  constructor(private membershipService: MembershipService) {}

  ngOnInit() {
    this.loadPlans();
    this.loadPatientMemberships();
  }

  loadPlans() {
    this.isLoading = true;
    const filter = new Filter(this.page, this.pageSize);
    // Filtering handled server-side via base repository predicates

    this.membershipService.getMembershipPlans(filter).then(
      (res) => {
        this.plans = res.body || [];
        this.totalCount = parseInt(res.headers?.get('TotalCount') || '0', 10);
        this.isLoading = false;
      },
      () => { this.plans = []; this.isLoading = false; }
    );
  }

  loadPatientMemberships() {
    this.pmIsLoading = true;
    const filter = new Filter(this.pmPage, this.pageSize);

    this.membershipService.getPatientMemberships(filter).then(
      (res) => {
        this.patientMemberships = res.body || [];
        this.pmTotalCount = parseInt(res.headers?.get('TotalCount') || '0', 10);
        this.pmIsLoading = false;
      },
      () => { this.patientMemberships = []; this.pmIsLoading = false; }
    );
  }

  onPlanTypeChange(v: string) { this.filterPlanType = v || ''; this.page = 1; this.loadPlans(); }
  onStatusChange(v: string) { this.filterStatus = v || ''; this.page = 1; this.loadPlans(); }

  openCreate() {
    this.editingId = null;
    this.formData = { planType: 'BASIC', isActive: true, durationMonths: 12, loyaltyPointsPerVisit: 0, discountPercentage: 0 };
    this.showForm = true;
  }

  openEdit(item: any) {
    this.editingId = item.id || null;
    this.formData = { ...item };
    this.showForm = true;
  }

  closeForm() { this.showForm = false; this.formData = {}; this.editingId = null; }

  savePlan() {
    if (!this.formData.name || !this.formData.planType) {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'Name and Plan Type are required.' });
      return;
    }
    const promise = this.editingId
      ? this.membershipService.updateMembershipPlan(this.editingId, this.formData)
      : this.membershipService.createMembershipPlan(this.formData);

    promise.then(
      () => { Swal.fire({ icon: 'success', title: 'Saved', timer: 1500, showConfirmButton: false }); this.closeForm(); this.loadPlans(); },
      (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Save failed.' })
    );
  }

  deletePlan(id: string) {
    Swal.fire({ title: 'Delete?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete' }).then((r) => {
      if (r.isConfirmed) {
        this.membershipService.deleteMembershipPlan(id).then(() => { this.loadPlans(); });
      }
    });
  }

  awardPoints(membership: any) {
    Swal.fire({ title: 'Award Points', input: 'number', inputLabel: 'Points to award', showCancelButton: true }).then((r) => {
      if (r.isConfirmed && r.value) {
        this.membershipService.awardPoints(membership.id, +r.value, 'Manual award').then(
          () => { Swal.fire({ icon: 'success', title: 'Points Awarded', timer: 1500, showConfirmButton: false }); this.loadPatientMemberships(); },
          (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Failed.' })
        );
      }
    });
  }

  redeemPoints(membership: any) {
    Swal.fire({ title: 'Redeem Points', input: 'number', inputLabel: 'Points to redeem', showCancelButton: true }).then((r) => {
      if (r.isConfirmed && r.value) {
        this.membershipService.redeemPoints(membership.id, +r.value, 'Manual redemption').then(
          () => { Swal.fire({ icon: 'success', title: 'Points Redeemed', timer: 1500, showConfirmButton: false }); this.loadPatientMemberships(); },
          (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Failed.' })
        );
      }
    });
  }

  renewMembership(membership: any) {
    Swal.fire({ title: 'Renew Membership?', icon: 'question', showCancelButton: true, confirmButtonText: 'Renew' }).then((r) => {
      if (r.isConfirmed) {
        this.membershipService.renewMembership(membership.id).then(
          () => { Swal.fire({ icon: 'success', title: 'Renewed', timer: 1500, showConfirmButton: false }); this.loadPatientMemberships(); },
          (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Renewal failed.' })
        );
      }
    });
  }

  switchTab(tab: 'plans' | 'enrollments') { this.activeTab = tab; }

  onPageChange(p: number) { this.page = p; this.loadPlans(); }
  onPmPageChange(p: number) { this.pmPage = p; this.loadPatientMemberships(); }
  get totalPages(): number { return Math.max(1, Math.ceil(this.totalCount / this.pageSize)); }
  get pmTotalPages(): number { return Math.max(1, Math.ceil(this.pmTotalCount / this.pageSize)); }
}
