import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientConsultationSoapNotesEntryComponent } from './patient-consultation-soap-notes-entry.component';

describe('PatientConsultationSoapNotesEntryComponent', () => {
  let component: PatientConsultationSoapNotesEntryComponent;
  let fixture: ComponentFixture<PatientConsultationSoapNotesEntryComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientConsultationSoapNotesEntryComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientConsultationSoapNotesEntryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
