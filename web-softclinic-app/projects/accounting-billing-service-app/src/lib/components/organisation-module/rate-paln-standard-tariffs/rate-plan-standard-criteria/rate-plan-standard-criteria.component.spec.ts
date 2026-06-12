import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RatePlanStandardCriteriaComponent } from './rate-plan-standard-criteria.component';

describe('RatePlanStandardCriteriaComponent', () => {
  let component: RatePlanStandardCriteriaComponent;
  let fixture: ComponentFixture<RatePlanStandardCriteriaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RatePlanStandardCriteriaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RatePlanStandardCriteriaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
