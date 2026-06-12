import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeLeaveMasterListComponent } from './employee-leave-master-list.component';

describe('EmployeeLeaveMasterListComponent', () => {
  let component: EmployeeLeaveMasterListComponent;
  let fixture: ComponentFixture<EmployeeLeaveMasterListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmployeeLeaveMasterListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeLeaveMasterListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
