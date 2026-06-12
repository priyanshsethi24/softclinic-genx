import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BaseRatePlanListComponent } from './base-rate-plan-list.component';

describe('BaseRatePlanListComponent', () => {
  let component: BaseRatePlanListComponent;
  let fixture: ComponentFixture<BaseRatePlanListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BaseRatePlanListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BaseRatePlanListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
