import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseorderrequisitionItemListComponent } from './purchaseorderrequisition-item-list.component';

describe('PurchaseorderrequisitionItemListComponent', () => {
  let component: PurchaseorderrequisitionItemListComponent;
  let fixture: ComponentFixture<PurchaseorderrequisitionItemListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseorderrequisitionItemListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseorderrequisitionItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
