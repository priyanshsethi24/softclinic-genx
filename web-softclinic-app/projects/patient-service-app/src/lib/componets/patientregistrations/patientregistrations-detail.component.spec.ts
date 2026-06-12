import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientregistrationsDetailComponent } from './patientregistrations-detail.component';

describe('PatientregistrationsDetailComponent', () => {
  let component: PatientregistrationsDetailComponent;
  let fixture: ComponentFixture<PatientregistrationsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientregistrationsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientregistrationsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
