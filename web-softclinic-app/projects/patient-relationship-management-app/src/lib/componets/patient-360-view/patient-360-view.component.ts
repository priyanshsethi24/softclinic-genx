import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Patient360Service } from '../../services/patient360.service';
import { Patient360Model } from '../../models/patient360.model';

@Component({
  selector: 'app-patient-360-view',
  templateUrl: './patient-360-view.component.html',
  styleUrls: ['./patient-360-view.component.scss'],
})
export class Patient360ViewComponent implements OnInit {
  patientId = '';
  searchId = '';
  data: Patient360Model | null = null;
  isLoading = false;
  error = '';

  constructor(
    private patient360Service: Patient360Service,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('patientId');
    if (id) {
      this.patientId = id;
      this.searchId = id;
      this.load();
    }
  }

  search() {
    if (!this.searchId.trim()) return;
    this.patientId = this.searchId.trim();
    this.load();
  }

  load() {
    if (!this.patientId) return;
    this.isLoading = true;
    this.error = '';
    this.patient360Service.getPatient360(this.patientId).then(
      (result) => {
        this.data = result;
        this.isLoading = false;
      },
      (err) => {
        this.data = null;
        this.error = err?.error?.message || 'Failed to load patient data.';
        this.isLoading = false;
      }
    );
  }

  get optedInChannels(): string {
    if (!this.data?.communicationPreferences) return 'None';
    return this.data.communicationPreferences
      .filter((p) => p.isOptedIn)
      .map((p) => p.channel)
      .join(', ') || 'None';
  }

  get avgSatisfaction(): string {
    const scores = this.data?.satisfactionScores;
    if (!scores?.length) return 'N/A';
    const avg = scores.reduce((sum, s) => sum + (s.score || 0), 0) / scores.length;
    return avg.toFixed(1);
  }
}
