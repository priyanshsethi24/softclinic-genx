import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeedDepartmentClinicAreaDetailComponent } from './employeed-department-clinic-area-detail.component';

describe('EmployeedDepartmentClinicAreaDetailComponent', () => {
  let component: EmployeedDepartmentClinicAreaDetailComponent;
  let fixture: ComponentFixture<EmployeedDepartmentClinicAreaDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeedDepartmentClinicAreaDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeedDepartmentClinicAreaDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
