import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTariffDoctorwiseComponent } from './service-tariff-doctorwise.component';

describe('ServiceTariffDoctorwiseComponent', () => {
  let component: ServiceTariffDoctorwiseComponent;
  let fixture: ComponentFixture<ServiceTariffDoctorwiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ServiceTariffDoctorwiseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTariffDoctorwiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
