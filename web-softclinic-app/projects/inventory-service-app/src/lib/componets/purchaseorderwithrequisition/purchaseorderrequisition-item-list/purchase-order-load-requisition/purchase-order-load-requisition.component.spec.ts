import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseOrderLoadRequisitionComponent } from './purchase-order-load-requisition.component';

describe('PurchaseOrderLoadRequisitionComponent', () => {
  let component: PurchaseOrderLoadRequisitionComponent;
  let fixture: ComponentFixture<PurchaseOrderLoadRequisitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseOrderLoadRequisitionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseOrderLoadRequisitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
