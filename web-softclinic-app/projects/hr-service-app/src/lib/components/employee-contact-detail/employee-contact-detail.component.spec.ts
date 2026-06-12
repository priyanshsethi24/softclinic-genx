import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeContactDetailComponent } from './employee-contact-detail.component';

describe('EmployeeContactDetailComponent', () => {
  let component: EmployeeContactDetailComponent;
  let fixture: ComponentFixture<EmployeeContactDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeContactDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeContactDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
