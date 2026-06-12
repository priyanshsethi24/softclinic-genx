import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CostEstimationDetailsComponent } from './cost-estimation-details.component';

describe('CostEstimationDetailsComponent', () => {
  let component: CostEstimationDetailsComponent;
  let fixture: ComponentFixture<CostEstimationDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CostEstimationDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CostEstimationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
