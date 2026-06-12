import { Component, OnInit } from '@angular/core';
import { PatientComplaintService } from '../../services/patient-complaint.service';

@Component({
  selector: 'app-patient-complaint-reports',
  templateUrl: './patient-complaint-reports.component.html',
  styleUrls: ['./patient-complaint-reports.component.scss'],
})
export class PatientComplaintReportsComponent implements OnInit {
  fromDate = '';
  toDate = '';
  metrics: any = null;
  nabh: any = null;
  loading = false;
  error: string | null = null;

  constructor(private svc: PatientComplaintService) {}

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
    const fd = new Date(this.fromDate).toISOString();
    const td = new Date(this.toDate);
    td.setHours(23, 59, 59, 999);
    const tdIso = td.toISOString();
    Promise.all([this.svc.metrics(fd, tdIso), this.svc.nabhReport(fd, tdIso)])
      .then(([m, n]) => {
        this.metrics = m;
        this.nabh = n;
      })
      .catch(() => {
        this.error = 'Unable to load reports.';
      })
      .finally(() => (this.loading = false));
  }
}
