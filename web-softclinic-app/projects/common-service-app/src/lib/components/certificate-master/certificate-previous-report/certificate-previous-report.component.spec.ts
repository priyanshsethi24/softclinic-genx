import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CertificatePreviousReportComponent } from './certificate-previous-report.component';

describe('CertificatePreviousReportComponent', () => {
  let component: CertificatePreviousReportComponent;
  let fixture: ComponentFixture<CertificatePreviousReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CertificatePreviousReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CertificatePreviousReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
