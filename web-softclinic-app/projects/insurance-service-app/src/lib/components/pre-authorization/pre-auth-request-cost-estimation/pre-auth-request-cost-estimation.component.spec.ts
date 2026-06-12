import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreAuthRequestCostEstimationComponent } from './pre-auth-request-cost-estimation.component';

describe('PreAuthRequestCostEstimationComponent', () => {
  let component: PreAuthRequestCostEstimationComponent;
  let fixture: ComponentFixture<PreAuthRequestCostEstimationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreAuthRequestCostEstimationComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PreAuthRequestCostEstimationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
