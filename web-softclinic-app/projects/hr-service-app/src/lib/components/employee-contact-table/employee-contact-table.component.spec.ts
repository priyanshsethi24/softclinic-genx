import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeContactTableComponent } from './employee-contact-table.component';

describe('EmployeeContactTableComponent', () => {
  let component: EmployeeContactTableComponent;
  let fixture: ComponentFixture<EmployeeContactTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EmployeeContactTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeContactTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
