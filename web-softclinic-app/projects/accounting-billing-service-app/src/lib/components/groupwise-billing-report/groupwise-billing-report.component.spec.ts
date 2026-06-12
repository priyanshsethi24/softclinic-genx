import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupwiseBillingReportComponent } from './groupwise-billing-report.component';

describe('GroupwiseBillingReportComponent', () => {
  let component: GroupwiseBillingReportComponent;
  let fixture: ComponentFixture<GroupwiseBillingReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GroupwiseBillingReportComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupwiseBillingReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
