import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GrnreturnsummaryReportComponent } from './grnreturnsummary-report.component';

describe('GrnreturnsummaryReportComponent', () => {
  let component: GrnreturnsummaryReportComponent;
  let fixture: ComponentFixture<GrnreturnsummaryReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GrnreturnsummaryReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GrnreturnsummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
