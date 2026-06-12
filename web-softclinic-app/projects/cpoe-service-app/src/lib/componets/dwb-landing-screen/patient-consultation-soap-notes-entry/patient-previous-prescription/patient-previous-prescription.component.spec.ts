import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientPreviousPrescriptionComponent } from './patient-previous-prescription.component';

describe('PatientPreviousPrescriptionComponent', () => {
  let component: PatientPreviousPrescriptionComponent;
  let fixture: ComponentFixture<PatientPreviousPrescriptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatientPreviousPrescriptionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientPreviousPrescriptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
