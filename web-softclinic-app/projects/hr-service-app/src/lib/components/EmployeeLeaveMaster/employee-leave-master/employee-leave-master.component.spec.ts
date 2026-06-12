import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeLeaveMasterComponent } from './employee-leave-master.component';

describe('EmployeeLeaveMasterComponent', () => {
  let component: EmployeeLeaveMasterComponent;
  let fixture: ComponentFixture<EmployeeLeaveMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmployeeLeaveMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeLeaveMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
