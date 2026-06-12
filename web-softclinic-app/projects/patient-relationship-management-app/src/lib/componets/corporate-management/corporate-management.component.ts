import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { Filter } from 'pck-general-components';
import { CorporateService } from '../../services/corporate.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-corporate-management',
  templateUrl: './corporate-management.component.html',
  styleUrls: ['./corporate-management.component.scss'],
})
export class CorporateManagementComponent implements OnInit {
  activeTab: 'clients' | 'doctors' = 'clients';

  // Corporate Clients
  clients: any[] = [];
  clientTotalCount = 0;
  clientPage = 1;
  pageSize = 20;
  clientLoading = false;

  // Referral Doctors
  doctors: any[] = [];
  doctorTotalCount = 0;
  doctorPage = 1;
  doctorLoading = false;

  // Client form
  showClientForm = false;
  editingClientId: string | null = null;
  clientFormData: any = {};

  // Doctor form
  showDoctorForm = false;
  editingDoctorId: string | null = null;
  doctorFormData: any = {};

  contractTypeOptions = [
    { id: '', displayName: 'All Types' },
    { id: 'ANNUAL', displayName: 'Annual' },
    { id: 'MULTI_YEAR', displayName: 'Multi-Year' },
    { id: 'PROJECT', displayName: 'Project Based' },
  ];

  filterForm = new FormGroup({
    ContractType: new FormControl(''),
  });
  filterContractType = '';

  constructor(private corporateService: CorporateService) {}

  ngOnInit() {
    this.loadClients();
    this.loadDoctors();
  }

  // Corporate Clients
  loadClients() {
    this.clientLoading = true;
    const filter = new Filter(this.clientPage, this.pageSize);
    // Filtering handled server-side via base repository predicates

    this.corporateService.getCorporateClients(filter).then(
      (res) => {
        this.clients = res.body || [];
        this.clientTotalCount = parseInt(res.headers?.get('TotalCount') || '0', 10);
        this.clientLoading = false;
      },
      () => { this.clients = []; this.clientLoading = false; }
    );
  }

  onContractTypeChange(v: string) { this.filterContractType = v || ''; this.clientPage = 1; this.loadClients(); }

  openCreateClient() {
    this.editingClientId = null;
    this.clientFormData = { contractType: 'ANNUAL', discountPercentage: 0, maxEmployees: 0 };
    this.showClientForm = true;
  }

  openEditClient(item: any) {
    this.editingClientId = item.id || null;
    this.clientFormData = { ...item };
    this.showClientForm = true;
  }

  closeClientForm() { this.showClientForm = false; this.clientFormData = {}; this.editingClientId = null; }

  saveClient() {
    if (!this.clientFormData.companyName) {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'Company Name is required.' });
      return;
    }
    const promise = this.editingClientId
      ? this.corporateService.updateCorporateClient(this.editingClientId, this.clientFormData)
      : this.corporateService.createCorporateClient(this.clientFormData);

    promise.then(
      () => { Swal.fire({ icon: 'success', title: 'Saved', timer: 1500, showConfirmButton: false }); this.closeClientForm(); this.loadClients(); },
      (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Save failed.' })
    );
  }

  deleteClient(id: string) {
    Swal.fire({ title: 'Delete?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete' }).then((r) => {
      if (r.isConfirmed) {
        this.corporateService.deleteCorporateClient(id).then(() => { this.loadClients(); });
      }
    });
  }

  // Referral Doctors
  loadDoctors() {
    this.doctorLoading = true;
    const filter = new Filter(this.doctorPage, this.pageSize);

    this.corporateService.getReferralDoctors(filter).then(
      (res) => {
        this.doctors = res.body || [];
        this.doctorTotalCount = parseInt(res.headers?.get('TotalCount') || '0', 10);
        this.doctorLoading = false;
      },
      () => { this.doctors = []; this.doctorLoading = false; }
    );
  }

  openCreateDoctor() {
    this.editingDoctorId = null;
    this.doctorFormData = { commissionPercentage: 0, totalReferrals: 0 };
    this.showDoctorForm = true;
  }

  openEditDoctor(item: any) {
    this.editingDoctorId = item.id || null;
    this.doctorFormData = { ...item };
    this.showDoctorForm = true;
  }

  closeDoctorForm() { this.showDoctorForm = false; this.doctorFormData = {}; this.editingDoctorId = null; }

  saveDoctor() {
    if (!this.doctorFormData.doctorName) {
      Swal.fire({ icon: 'warning', title: 'Validation', text: 'Doctor Name is required.' });
      return;
    }
    const promise = this.editingDoctorId
      ? this.corporateService.updateReferralDoctor(this.editingDoctorId, this.doctorFormData)
      : this.corporateService.createReferralDoctor(this.doctorFormData);

    promise.then(
      () => { Swal.fire({ icon: 'success', title: 'Saved', timer: 1500, showConfirmButton: false }); this.closeDoctorForm(); this.loadDoctors(); },
      (err) => Swal.fire({ icon: 'error', title: 'Error', text: err?.error?.message || 'Save failed.' })
    );
  }

  deleteDoctor(id: string) {
    Swal.fire({ title: 'Delete?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Delete' }).then((r) => {
      if (r.isConfirmed) {
        this.corporateService.deleteReferralDoctor(id).then(() => { this.loadDoctors(); });
      }
    });
  }

  switchTab(tab: 'clients' | 'doctors') { this.activeTab = tab; }

  onClientPageChange(p: number) { this.clientPage = p; this.loadClients(); }
  onDoctorPageChange(p: number) { this.doctorPage = p; this.loadDoctors(); }
  get clientTotalPages(): number { return Math.max(1, Math.ceil(this.clientTotalCount / this.pageSize)); }
  get doctorTotalPages(): number { return Math.max(1, Math.ceil(this.doctorTotalCount / this.pageSize)); }
}
