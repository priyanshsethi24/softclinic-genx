import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Filter } from 'pck-general-components';
import { PatientComplaintModel, PatientComplaintService } from '../../services/patient-complaint.service';

@Component({
  selector: 'app-patient-complaints',
  templateUrl: './patient-complaints.component.html',
  styleUrls: ['./patient-complaints.component.scss'],
})
export class PatientComplaintsComponent implements OnInit {
  rows: PatientComplaintModel[] = [];
  totalCount = 0;
  pageIndex = 0;
  pageSize = 10;
  loading = false;
  error: string | null = null;

  fromDate = '';
  toDate = '';
  statusFilter = '';
  patientSearch = '';

  constructor(
    private patientComplaintService: PatientComplaintService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.setDefaultDates();
    this.load();
  }

  setDefaultDates(): void {
    const t = new Date();
    const y = t.getFullYear();
    const m = String(t.getMonth() + 1).padStart(2, '0');
    const d = String(t.getDate()).padStart(2, '0');
    this.fromDate = `${y}-${m}-01`;
    this.toDate = `${y}-${m}-${d}`;
  }

  load(): void {
    this.loading = true;
    this.error = null;
    const filter = new Filter(this.pageIndex + 1, this.pageSize);
    this.patientComplaintService
      .list(filter, {
        fromDate: this.fromDate,
        toDate: this.toDate,
        complaintStatus: this.statusFilter || undefined,
        patientSearch: this.patientSearch || undefined,
      })
      .then(
        (res) => {
          this.rows = res.body || [];
          const h = res.headers?.get?.('TotalCount');
          this.totalCount = h ? parseInt(h, 10) : this.rows.length;
        },
        () => {
          this.error = 'Unable to load complaints.';
          this.rows = [];
        }
      )
      .finally(() => {
        this.loading = false;
      });
  }

  openDetail(row: PatientComplaintModel): void {
    if (row.id) {
      this.router.navigate(['/patient-relationship-management/complaint-management', row.id]);
    }
  }

  createNew(): void {
    this.router.navigate(['/patient-relationship-management/complaint-management', 'new']);
  }
}
