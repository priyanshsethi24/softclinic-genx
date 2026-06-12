import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientAddressListComponent } from './patient-address-list.component';

describe('PatientAddressListComponent', () => {
  let component: PatientAddressListComponent;
  let fixture: ComponentFixture<PatientAddressListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatientAddressListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientAddressListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
