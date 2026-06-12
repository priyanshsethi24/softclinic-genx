import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientVitalSignRecordingAndReviewingDetailComponent } from './patient-vital-sign-recording-and-reviewing-detail.component';

describe('PatientVitalSignRecordingAndReviewingDetailComponent', () => {
  let component: PatientVitalSignRecordingAndReviewingDetailComponent;
  let fixture: ComponentFixture<PatientVitalSignRecordingAndReviewingDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientVitalSignRecordingAndReviewingDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientVitalSignRecordingAndReviewingDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
