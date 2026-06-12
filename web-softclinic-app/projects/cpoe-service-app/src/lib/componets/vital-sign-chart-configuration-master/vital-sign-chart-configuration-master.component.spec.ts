import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalSignChartConfigurationMasterComponent } from './vital-sign-chart-configuration-master.component';

describe('VitalSignChartConfigurationMasterComponent', () => {
  let component: VitalSignChartConfigurationMasterComponent;
  let fixture: ComponentFixture<VitalSignChartConfigurationMasterComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VitalSignChartConfigurationMasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalSignChartConfigurationMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
