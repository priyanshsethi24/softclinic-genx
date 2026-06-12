import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingEstimateDetailComponent } from './billing-estimate-detail.component';

describe('BillingAsstimentDetailComponent', () => {
  let component: BillingEstimateDetailComponent;
  let fixture: ComponentFixture<BillingEstimateDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BillingEstimateDetailComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingEstimateDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
