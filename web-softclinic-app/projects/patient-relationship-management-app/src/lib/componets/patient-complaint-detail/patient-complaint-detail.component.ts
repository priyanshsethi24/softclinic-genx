import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PatientComplaintModel, PatientComplaintService } from '../../services/patient-complaint.service';

@Component({
  selector: 'app-patient-complaint-detail',
  templateUrl: './patient-complaint-detail.component.html',
  styleUrls: ['./patient-complaint-detail.component.scss'],
})
export class PatientComplaintDetailComponent implements OnInit {
  id: string | null = null;
  isNew = false;
  model: PatientComplaintModel = { description: '', complaintStatus: 'REGISTERED' };
  loading = false;
  message: string | null = null;
  error: string | null = null;

  catCategory = '';
  catSub = '';
  assignDept = '';
  assignUser = '';
  noteText = '';
  actionText = '';
  resolveSummary = '';
  resolveRoot = '';
  reopenReason = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private svc: PatientComplaintService
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((pm) => {
      this.id = pm.get('id');
      this.isNew = this.id === 'new';
      if (!this.isNew && this.id) {
        this.load();
      }
    });
  }

  load(): void {
    if (!this.id) return;
    this.loading = true;
    this.error = null;
    this.svc
      .getById(this.id)
      .then(
        (m) => {
          this.model = m;
        },
        () => {
          this.error = 'Failed to load complaint.';
        }
      )
      .finally(() => (this.loading = false));
  }

  saveNew(): void {
    if (!this.model.description?.trim()) {
      this.error = 'Description is required.';
      return;
    }
    this.loading = true;
    this.error = null;
    this.svc
      .register(this.model)
      .then(
        (m) => {
          this.message = 'Registered.';
          if (m.id) {
            this.router.navigate(['/patient-relationship-management/complaint-management', m.id]);
          }
        },
        (e) => {
          this.error = e?.error?.message || e?.message || 'Register failed.';
        }
      )
      .finally(() => (this.loading = false));
  }

  saveEdit(): void {
    if (!this.id || this.isNew) return;
    this.loading = true;
    this.svc
      .update(this.id, this.model)
      .then(
        () => {
          this.message = 'Saved.';
          this.load();
        },
        () => (this.error = 'Update failed.')
      )
      .finally(() => (this.loading = false));
  }

  run(op: string): void {
    if (!this.id || this.isNew) return;
    this.loading = true;
    this.message = null;
    this.error = null;
    const done = (p: Promise<PatientComplaintModel>) =>
      p.then(
        (m) => {
          this.model = m;
          this.message = 'OK';
        },
        (e) => {
          this.error = e?.error || e?.message || 'Action failed.';
        }
      ).finally(() => (this.loading = false));

    switch (op) {
      case 'cat':
        return void done(this.svc.categorize(this.id, this.catCategory, this.catSub));
      case 'assign':
        return void done(
          this.svc.assign(
            this.id,
            this.assignDept ? this.assignDept : null,
            this.assignUser ? this.assignUser : null
          )
        );
      case 'note':
        return void done(this.svc.addInvestigationNote(this.id, this.noteText));
      case 'action':
        return void done(this.svc.addResolutionAction(this.id, this.actionText));
      case 'propose':
        return void done(this.svc.proposeResolution(this.id));
      case 'resolve':
        return void done(this.svc.resolve(this.id, this.resolveSummary, this.resolveRoot || null));
      case 'close':
        return void done(this.svc.close(this.id));
      case 'reopen':
        return void done(this.svc.reopen(this.id, this.reopenReason));
      default:
        this.loading = false;
    }
  }

  back(): void {
    this.router.navigate(['/patient-relationship-management/complaint-management']);
  }
}
