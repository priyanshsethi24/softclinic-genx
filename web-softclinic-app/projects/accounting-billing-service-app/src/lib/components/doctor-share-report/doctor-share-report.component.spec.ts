import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorShareReportComponent } from './doctor-share-report.component';

describe('DoctorShareReportComponent', () => {
  let component: DoctorShareReportComponent;
  let fixture: ComponentFixture<DoctorShareReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DoctorShareReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DoctorShareReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
