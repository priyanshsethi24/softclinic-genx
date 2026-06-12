import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddItemdetailsPurchaseReturnComponent } from './add-itemdetails-purchase-return.component';

describe('AddItemdetailsPurchaseReturnComponent', () => {
  let component: AddItemdetailsPurchaseReturnComponent;
  let fixture: ComponentFixture<AddItemdetailsPurchaseReturnComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddItemdetailsPurchaseReturnComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AddItemdetailsPurchaseReturnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
