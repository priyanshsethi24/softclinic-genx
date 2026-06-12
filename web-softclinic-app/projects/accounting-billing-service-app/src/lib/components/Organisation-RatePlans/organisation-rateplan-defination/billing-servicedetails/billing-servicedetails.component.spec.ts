import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingServicedetailsComponent } from './billing-servicedetails.component';

describe('BillingServicedetailsComponent', () => {
  let component: BillingServicedetailsComponent;
  let fixture: ComponentFixture<BillingServicedetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingServicedetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingServicedetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
