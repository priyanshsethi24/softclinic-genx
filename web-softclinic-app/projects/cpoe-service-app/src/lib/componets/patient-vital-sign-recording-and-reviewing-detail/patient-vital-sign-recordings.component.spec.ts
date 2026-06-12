import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientVitalSignRecordingsComponent } from './patient-vital-sign-recordings.component';

describe('PatientVitalSignRecordingsComponent', () => {
  let component: PatientVitalSignRecordingsComponent;
  let fixture: ComponentFixture<PatientVitalSignRecordingsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientVitalSignRecordingsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientVitalSignRecordingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
