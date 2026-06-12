import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillAdjustmentDiscountComponent } from './bill-adjustment-discount.component';

describe('BillAdjustmentDiscountComponent', () => {
  let component: BillAdjustmentDiscountComponent;
  let fixture: ComponentFixture<BillAdjustmentDiscountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillAdjustmentDiscountComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillAdjustmentDiscountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
