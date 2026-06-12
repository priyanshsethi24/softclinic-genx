import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseBillingAddComponent } from './purchase-billing-add.component';

describe('PurchaseBillingAddComponent', () => {
  let component: PurchaseBillingAddComponent;
  let fixture: ComponentFixture<PurchaseBillingAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseBillingAddComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseBillingAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
