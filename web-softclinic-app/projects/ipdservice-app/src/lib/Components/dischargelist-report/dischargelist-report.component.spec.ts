import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DischargelistReportComponent } from './dischargelist-report.component';

describe('DischargelistReportComponent', () => {
  let component: DischargelistReportComponent;
  let fixture: ComponentFixture<DischargelistReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DischargelistReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DischargelistReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
