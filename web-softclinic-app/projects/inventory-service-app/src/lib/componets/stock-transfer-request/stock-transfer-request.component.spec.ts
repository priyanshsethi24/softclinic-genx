import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTransferRequestComponent } from './stock-transfer-request.component';

describe('StockTransferRequestComponent', () => {
  let component: StockTransferRequestComponent;
  let fixture: ComponentFixture<StockTransferRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockTransferRequestComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockTransferRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
