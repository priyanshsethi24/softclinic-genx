import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientRegistrationModalComponent } from './patient-registration-modal.component';

describe('PatientRegistrationModalComponent', () => {
  let component: PatientRegistrationModalComponent;
  let fixture: ComponentFixture<PatientRegistrationModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatientRegistrationModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientRegistrationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
