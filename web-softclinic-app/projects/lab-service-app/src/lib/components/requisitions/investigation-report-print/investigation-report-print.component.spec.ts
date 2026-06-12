import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvestigationReportPrintComponent } from './investigation-report-print.component';

describe('InvestigationReportPrintComponent', () => {
  let component: InvestigationReportPrintComponent;
  let fixture: ComponentFixture<InvestigationReportPrintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InvestigationReportPrintComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InvestigationReportPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
