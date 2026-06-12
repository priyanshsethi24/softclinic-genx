import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingEstimatePatientwiseHistoryComponent } from './billing-estimate-patientwise-history.component';

describe('BillingEstimatePatientwiseHistoryComponent', () => {
  let component: BillingEstimatePatientwiseHistoryComponent;
  let fixture: ComponentFixture<BillingEstimatePatientwiseHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingEstimatePatientwiseHistoryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingEstimatePatientwiseHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
