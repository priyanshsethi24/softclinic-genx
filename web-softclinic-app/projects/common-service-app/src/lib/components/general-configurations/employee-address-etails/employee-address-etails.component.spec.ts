import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeAddressEtailsComponent } from './employee-address-etails.component';

describe('EmployeeAddressEtailsComponent', () => {
  let component: EmployeeAddressEtailsComponent;
  let fixture: ComponentFixture<EmployeeAddressEtailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmployeeAddressEtailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EmployeeAddressEtailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
