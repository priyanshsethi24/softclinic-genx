import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeDependentDetailComponent } from './employee-dependent-detail.component';

describe('EmployeeDependentDetailComponent', () => {
  let component: EmployeeDependentDetailComponent;
  let fixture: ComponentFixture<EmployeeDependentDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeDependentDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeDependentDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
