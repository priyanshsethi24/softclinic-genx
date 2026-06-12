import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CurrentStockSummaryComponent } from './current-stock-summary.component';

describe('CurrentStockSummaryComponent', () => {
  let component: CurrentStockSummaryComponent;
  let fixture: ComponentFixture<CurrentStockSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CurrentStockSummaryComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CurrentStockSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
