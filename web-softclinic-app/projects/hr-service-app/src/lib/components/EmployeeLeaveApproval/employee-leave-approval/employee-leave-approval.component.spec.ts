import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeLeaveApprovalComponent } from './employee-leave-approval.component';

describe('EmployeeLeaveApprovalComponent', () => {
  let component: EmployeeLeaveApprovalComponent;
  let fixture: ComponentFixture<EmployeeLeaveApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmployeeLeaveApprovalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeLeaveApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
