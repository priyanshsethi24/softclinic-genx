import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeServiceGroupActivityDetailComponent } from './employee-service-group-activity-detail.component';

describe('EmployeeServiceGroupActivityDetailComponent', () => {
  let component: EmployeeServiceGroupActivityDetailComponent;
  let fixture: ComponentFixture<EmployeeServiceGroupActivityDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeServiceGroupActivityDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeServiceGroupActivityDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
