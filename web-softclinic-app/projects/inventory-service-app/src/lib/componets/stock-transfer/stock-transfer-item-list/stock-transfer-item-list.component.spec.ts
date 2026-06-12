import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTransferItemListComponent } from './stock-transfer-item-list.component';

describe('StockTransferItemListComponent', () => {
  let component: StockTransferItemListComponent;
  let fixture: ComponentFixture<StockTransferItemListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockTransferItemListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockTransferItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
