import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockAdjustmentGeneralComponent } from './stock-adjustment-general.component';

describe('StockAdjustmentGeneralComponent', () => {
  let component: StockAdjustmentGeneralComponent;
  let fixture: ComponentFixture<StockAdjustmentGeneralComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockAdjustmentGeneralComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockAdjustmentGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
