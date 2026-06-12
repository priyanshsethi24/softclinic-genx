
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTransferGeneralComponent } from './stock-transfer-general.component';

describe('StockTransferGeneralComponent', () => {
  let component: StockTransferGeneralComponent;
  let fixture: ComponentFixture<StockTransferGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StockTransferGeneralComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockTransferGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
