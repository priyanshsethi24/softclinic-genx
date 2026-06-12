import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceTariffOraganisationwiseComponent } from './service-tariff-oraganisationwise.component';

describe('ServiceTariffOraganisationwiseComponent', () => {
  let component: ServiceTariffOraganisationwiseComponent;
  let fixture: ComponentFixture<ServiceTariffOraganisationwiseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ServiceTariffOraganisationwiseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceTariffOraganisationwiseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
