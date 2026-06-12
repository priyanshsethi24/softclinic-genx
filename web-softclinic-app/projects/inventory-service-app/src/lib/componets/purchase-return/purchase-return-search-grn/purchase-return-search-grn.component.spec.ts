import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseReturnSearchGrnComponent } from './purchase-return-search-grn.component';

describe('PurchaseReturnSearchGrnComponent', () => {
  let component: PurchaseReturnSearchGrnComponent;
  let fixture: ComponentFixture<PurchaseReturnSearchGrnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseReturnSearchGrnComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseReturnSearchGrnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});