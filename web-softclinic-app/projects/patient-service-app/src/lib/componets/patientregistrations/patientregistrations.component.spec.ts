import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientregistrationsComponent } from './patientregistrations.component';

describe('PatientregistrationsComponent', () => {
  let component: PatientregistrationsComponent;
  let fixture: ComponentFixture<PatientregistrationsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientregistrationsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientregistrationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
