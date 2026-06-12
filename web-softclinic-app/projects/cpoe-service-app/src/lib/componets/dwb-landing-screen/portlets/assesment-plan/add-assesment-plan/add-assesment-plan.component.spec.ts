import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AddAssesmentPlanComponent } from './add-assesment-plan.component';

describe('AddAssesmentPlanComponent', () => {
  let component: AddAssesmentPlanComponent;
  let fixture: ComponentFixture<AddAssesmentPlanComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AddAssesmentPlanComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AddAssesmentPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
