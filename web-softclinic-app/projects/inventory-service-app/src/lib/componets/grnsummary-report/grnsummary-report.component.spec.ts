import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GrnsummaryReportComponent } from './grnsummary-report.component';

describe('GrnsummaryReportComponent', () => {
  let component: GrnsummaryReportComponent;
  let fixture: ComponentFixture<GrnsummaryReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GrnsummaryReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GrnsummaryReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
