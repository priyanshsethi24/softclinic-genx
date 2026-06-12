import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeSpecialityDetailComponent } from './employee-speciality-detail.component';

describe('EmployeeSpecialityDetailComponent', () => {
  let component: EmployeeSpecialityDetailComponent;
  let fixture: ComponentFixture<EmployeeSpecialityDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeSpecialityDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeSpecialityDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
