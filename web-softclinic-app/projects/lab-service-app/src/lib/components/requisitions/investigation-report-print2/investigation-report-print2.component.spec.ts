import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestigationReportPrint2Component } from './investigation-report-print2.component';

describe('InvestigationReportPrint2Component', () => {
  let component: InvestigationReportPrint2Component;
  let fixture: ComponentFixture<InvestigationReportPrint2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InvestigationReportPrint2Component ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestigationReportPrint2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
