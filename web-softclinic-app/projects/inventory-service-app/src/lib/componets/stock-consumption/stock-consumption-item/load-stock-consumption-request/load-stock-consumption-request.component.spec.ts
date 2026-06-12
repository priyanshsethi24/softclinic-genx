import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadStockConsumptionRequestComponent } from './load-stock-consumption-request.component';

describe('LoadStockConsumptionRequestComponent', () => {
  let component: LoadStockConsumptionRequestComponent;
  let fixture: ComponentFixture<LoadStockConsumptionRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LoadStockConsumptionRequestComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoadStockConsumptionRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
