import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeEducationDetailComponent } from './employee-education-detail.component';

describe('EmployeeEducationDetailComponent', () => {
  let component: EmployeeEducationDetailComponent;
  let fixture: ComponentFixture<EmployeeEducationDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeEducationDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeEducationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
