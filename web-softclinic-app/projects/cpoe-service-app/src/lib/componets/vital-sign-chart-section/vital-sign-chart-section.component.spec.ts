import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalSignChartSectionComponent } from './vital-sign-chart-section.component';

describe('VitalSignChartSectionComponent', () => {
  let component: VitalSignChartSectionComponent;
  let fixture: ComponentFixture<VitalSignChartSectionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VitalSignChartSectionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalSignChartSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
