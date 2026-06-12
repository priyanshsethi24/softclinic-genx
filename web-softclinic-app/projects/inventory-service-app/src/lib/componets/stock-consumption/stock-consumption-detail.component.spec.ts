import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockConsumptionDetailComponent } from './stock-consumption-detail.component';

describe('StockConsumptionDetailComponent', () => {
  let component: StockConsumptionDetailComponent;
  let fixture: ComponentFixture<StockConsumptionDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StockConsumptionDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StockConsumptionDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
