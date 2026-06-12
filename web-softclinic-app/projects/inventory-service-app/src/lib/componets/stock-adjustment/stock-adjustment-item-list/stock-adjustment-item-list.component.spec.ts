import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockAdjustmentItemListComponent } from './stock-adjustment-item-list.component';

describe('StockAdjustmentItemListComponent', () => {
  let component: StockAdjustmentItemListComponent;
  let fixture: ComponentFixture<StockAdjustmentItemListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockAdjustmentItemListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockAdjustmentItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
