import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutPatientAppointmentLaboratoryComponent } from './out-patient-appointment-laboratory.component';

describe('OutPatientAppointmentLaboratoryComponent', () => {
  let component: OutPatientAppointmentLaboratoryComponent;
  let fixture: ComponentFixture<OutPatientAppointmentLaboratoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OutPatientAppointmentLaboratoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OutPatientAppointmentLaboratoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
