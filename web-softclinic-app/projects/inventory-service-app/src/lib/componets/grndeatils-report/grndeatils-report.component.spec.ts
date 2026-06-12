import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GrndeatilsReportComponent } from './grndeatils-report.component';

describe('GrndeatilsReportComponent', () => {
  let component: GrndeatilsReportComponent;
  let fixture: ComponentFixture<GrndeatilsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GrndeatilsReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GrndeatilsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
