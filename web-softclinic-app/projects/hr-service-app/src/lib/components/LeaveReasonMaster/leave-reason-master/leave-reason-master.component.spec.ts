import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeaveReasonMasterComponent } from './leave-reason-master.component';

describe('LeaveReasonMasterComponent', () => {
  let component: LeaveReasonMasterComponent;
  let fixture: ComponentFixture<LeaveReasonMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LeaveReasonMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeaveReasonMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
