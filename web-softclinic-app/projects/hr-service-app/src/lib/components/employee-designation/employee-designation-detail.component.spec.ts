import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeDesignationDetailComponent } from './employee-designation-detail.component';

describe('EmployeeDesignationDetailComponent', () => {
  let component: EmployeeDesignationDetailComponent;
  let fixture: ComponentFixture<EmployeeDesignationDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeDesignationDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeDesignationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
