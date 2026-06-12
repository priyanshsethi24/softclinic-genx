import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DepositeReportListComponent } from './deposite-report-list.component';

describe('DepositeReportListComponent', () => {
  let component: DepositeReportListComponent;
  let fixture: ComponentFixture<DepositeReportListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DepositeReportListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DepositeReportListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
