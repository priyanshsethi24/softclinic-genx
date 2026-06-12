import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalSignChartConfigurationDetailComponent } from './vital-sign-chart-configuration-detail.component';

describe('VitalSignChartConfigurationDetailComponent', () => {
  let component: VitalSignChartConfigurationDetailComponent;
  let fixture: ComponentFixture<VitalSignChartConfigurationDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VitalSignChartConfigurationDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalSignChartConfigurationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
