import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssesmentPlanComponent } from './assesment-plan.component';

describe('AssesmentPlanComponent', () => {
  let component: AssesmentPlanComponent;
  let fixture: ComponentFixture<AssesmentPlanComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssesmentPlanComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssesmentPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
