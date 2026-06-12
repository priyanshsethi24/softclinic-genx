import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockTransferLoadRequestComponent } from './stock-transfer-load-request.component';

describe('StockTransferLoadRequestComponent', () => {
  let component: StockTransferLoadRequestComponent;
  let fixture: ComponentFixture<StockTransferLoadRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockTransferLoadRequestComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockTransferLoadRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
