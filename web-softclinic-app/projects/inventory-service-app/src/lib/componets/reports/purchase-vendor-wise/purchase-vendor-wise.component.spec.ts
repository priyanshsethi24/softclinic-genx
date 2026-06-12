import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseVendorWiseComponent } from './purchase-vendor-wise.component';

describe('PurchaseVendorWiseComponent', () => {
  let component: PurchaseVendorWiseComponent;
  let fixture: ComponentFixture<PurchaseVendorWiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PurchaseVendorWiseComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseVendorWiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
