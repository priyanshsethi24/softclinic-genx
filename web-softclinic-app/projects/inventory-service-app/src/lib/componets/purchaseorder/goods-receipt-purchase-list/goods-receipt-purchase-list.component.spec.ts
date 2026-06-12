import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoodsReceiptPurchaseListComponent } from './goods-receipt-purchase-list.component';

describe('GoodsReceiptPurchaseListComponent', () => {
  let component: GoodsReceiptPurchaseListComponent;
  let fixture: ComponentFixture<GoodsReceiptPurchaseListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoodsReceiptPurchaseListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(GoodsReceiptPurchaseListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
