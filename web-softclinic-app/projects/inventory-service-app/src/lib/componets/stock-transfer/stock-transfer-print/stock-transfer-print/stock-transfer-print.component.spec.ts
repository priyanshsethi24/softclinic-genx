import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTransferPrintComponent } from './stock-transfer-print.component';

describe('StockTransferPrintComponent', () => {
  let component: StockTransferPrintComponent;
  let fixture: ComponentFixture<StockTransferPrintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockTransferPrintComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockTransferPrintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
