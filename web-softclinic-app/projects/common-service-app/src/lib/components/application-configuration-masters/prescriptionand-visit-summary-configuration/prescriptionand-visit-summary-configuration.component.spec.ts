import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrescriptionandVisitSummaryConfigurationComponent } from './prescriptionand-visit-summary-configuration.component';

describe('PrescriptionandVisitSummaryConfigurationComponent', () => {
  let component: PrescriptionandVisitSummaryConfigurationComponent;
  let fixture: ComponentFixture<PrescriptionandVisitSummaryConfigurationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PrescriptionandVisitSummaryConfigurationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PrescriptionandVisitSummaryConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
