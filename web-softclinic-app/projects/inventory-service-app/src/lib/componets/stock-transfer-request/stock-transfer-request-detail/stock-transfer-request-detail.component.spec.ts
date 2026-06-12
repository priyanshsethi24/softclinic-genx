import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTransferRequestDetailComponent } from './stock-transfer-request-detail.component';

describe('StockTransferRequestDetailComponent', () => {
  let component: StockTransferRequestDetailComponent;
  let fixture: ComponentFixture<StockTransferRequestDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockTransferRequestDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockTransferRequestDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
