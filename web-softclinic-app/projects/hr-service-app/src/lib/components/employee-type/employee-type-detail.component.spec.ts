import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeTypeDetailComponent } from './employee-type-detail.component';

describe('EmployeeTypeDetailComponent', () => {
  let component: EmployeeTypeDetailComponent;
  let fixture: ComponentFixture<EmployeeTypeDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeTypeDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeTypeDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
