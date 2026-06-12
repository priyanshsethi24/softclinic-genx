import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeEducationTableComponent } from './employee-education-table.component';

describe('EmployeeEducationTableComponent', () => {
  let component: EmployeeEducationTableComponent;
  let fixture: ComponentFixture<EmployeeEducationTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeEducationTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeEducationTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
