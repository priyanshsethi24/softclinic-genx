import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingEstimateListComponent } from './billing-estimate-list.component';

describe('BillingAsstimentListComponent', () => {
  let component: BillingEstimateListComponent;
  let fixture: ComponentFixture<BillingEstimateListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BillingEstimateListComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingEstimateListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
