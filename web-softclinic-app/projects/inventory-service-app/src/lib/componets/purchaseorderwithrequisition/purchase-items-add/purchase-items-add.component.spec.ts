import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PurchaseItemsAddComponent } from './purchase-items-add.component';

describe('PurchaseItemsAddComponent', () => {
  let component: PurchaseItemsAddComponent;
  let fixture: ComponentFixture<PurchaseItemsAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PurchaseItemsAddComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PurchaseItemsAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
