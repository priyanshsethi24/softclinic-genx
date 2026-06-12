import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeDependentTableComponent } from './employee-dependent-table.component';

describe('EmployeeDependentTableComponent', () => {
  let component: EmployeeDependentTableComponent;
  let fixture: ComponentFixture<EmployeeDependentTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeDependentTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeDependentTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
