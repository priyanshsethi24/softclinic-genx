import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTransferRequestItemListComponent } from './stock-transfer-request-item-list.component';

describe('StockTransferRequestItemListComponent', () => {
  let component: StockTransferRequestItemListComponent;
  let fixture: ComponentFixture<StockTransferRequestItemListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockTransferRequestItemListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockTransferRequestItemListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
