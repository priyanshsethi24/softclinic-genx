import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeaveReasonMasterDetailComponent } from './leave-reason-master-detail.component';

describe('LeaveReasonMasterDetailComponent', () => {
  let component: LeaveReasonMasterDetailComponent;
  let fixture: ComponentFixture<LeaveReasonMasterDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LeaveReasonMasterDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LeaveReasonMasterDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
