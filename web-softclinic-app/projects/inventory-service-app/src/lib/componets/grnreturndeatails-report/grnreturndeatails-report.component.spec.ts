import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GrnreturndeatailsReportComponent } from './grnreturndeatails-report.component';

describe('GrnreturndeatailsReportComponent', () => {
  let component: GrnreturndeatailsReportComponent;
  let fixture: ComponentFixture<GrnreturndeatailsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GrnreturndeatailsReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GrnreturndeatailsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
