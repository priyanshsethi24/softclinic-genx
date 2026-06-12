import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTransferRequestGeneralComponent } from './stock-transfer-request-general.component';

describe('StockTransferRequestGeneralComponent', () => {
  let component: StockTransferRequestGeneralComponent;
  let fixture: ComponentFixture<StockTransferRequestGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockTransferRequestGeneralComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockTransferRequestGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
