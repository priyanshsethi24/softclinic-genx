import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeSpecialityComponent } from './employee-speciality.component';

describe('EmployeeSpecialityComponent', () => {
  let component: EmployeeSpecialityComponent;
  let fixture: ComponentFixture<EmployeeSpecialityComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeSpecialityComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeSpecialityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
