import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseAmountDetailsComponent } from './purchase-amount-details.component';

describe('PurchaseAmountDetailsComponent', () => {
  let component: PurchaseAmountDetailsComponent;
  let fixture: ComponentFixture<PurchaseAmountDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseAmountDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseAmountDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
