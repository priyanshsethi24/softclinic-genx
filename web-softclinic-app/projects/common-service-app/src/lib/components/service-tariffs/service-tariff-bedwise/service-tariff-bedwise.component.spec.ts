import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTariffBedwiseComponent } from './service-tariff-bedwise.component';

describe('ServiceTariffBedwiseComponent', () => {
  let component: ServiceTariffBedwiseComponent;
  let fixture: ComponentFixture<ServiceTariffBedwiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ServiceTariffBedwiseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTariffBedwiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
