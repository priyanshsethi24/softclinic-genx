import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutsourceReportComponent } from './outsource-report.component';

describe('OutsourceReportComponent', () => {
  let component: OutsourceReportComponent;
  let fixture: ComponentFixture<OutsourceReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OutsourceReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OutsourceReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
