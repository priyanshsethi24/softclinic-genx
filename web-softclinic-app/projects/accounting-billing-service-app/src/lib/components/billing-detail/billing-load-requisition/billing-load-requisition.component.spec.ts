import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BillingLoadRequisitionComponent } from './billing-load-requisition.component';

describe('BillingLoadRequisitionComponent', () => {
  let component: BillingLoadRequisitionComponent;
  let fixture: ComponentFixture<BillingLoadRequisitionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BillingLoadRequisitionComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BillingLoadRequisitionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
