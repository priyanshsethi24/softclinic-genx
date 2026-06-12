import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseItemGrnComponent } from './purchase-item-grn.component';

describe('PurchaseItemGrnComponent', () => {
  let component: PurchaseItemGrnComponent;
  let fixture: ComponentFixture<PurchaseItemGrnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseItemGrnComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseItemGrnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
