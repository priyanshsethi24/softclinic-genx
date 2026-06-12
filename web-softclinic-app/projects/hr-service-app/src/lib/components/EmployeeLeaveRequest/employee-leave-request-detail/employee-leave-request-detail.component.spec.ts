import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeLeaveRequestDetailComponent } from './employee-leave-request-detail.component';

describe('EmployeeLeaveRequestDetailComponent', () => {
  let component: EmployeeLeaveRequestDetailComponent;
  let fixture: ComponentFixture<EmployeeLeaveRequestDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmployeeLeaveRequestDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeLeaveRequestDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
