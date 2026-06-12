import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientdetailsReportComponent } from './patientdetails-report.component';

describe('PatientdetailsReportComponent', () => {
  let component: PatientdetailsReportComponent;
  let fixture: ComponentFixture<PatientdetailsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatientdetailsReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientdetailsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
