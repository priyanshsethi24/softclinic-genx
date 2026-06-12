import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionlistReportComponent } from './admissionlist-report.component';

describe('AdmissionlistReportComponent', () => {
  let component: AdmissionlistReportComponent;
  let fixture: ComponentFixture<AdmissionlistReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionlistReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionlistReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
