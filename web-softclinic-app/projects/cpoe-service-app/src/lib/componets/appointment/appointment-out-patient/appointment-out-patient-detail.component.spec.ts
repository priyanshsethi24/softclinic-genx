import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AppointmentOutPatientDetailComponent } from './appointment-out-patient-detail.component';

describe('AppointmentOutPatientDetailComponent', () => {
  let component: AppointmentOutPatientDetailComponent;
  let fixture: ComponentFixture<AppointmentOutPatientDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AppointmentOutPatientDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppointmentOutPatientDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
