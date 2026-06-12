import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyRequisitionReportComponent } from './radiology-requisition-report.component';

describe('RadiologyRequisitionReportComponent', () => {
  let component: RadiologyRequisitionReportComponent;
  let fixture: ComponentFixture<RadiologyRequisitionReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RadiologyRequisitionReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyRequisitionReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
