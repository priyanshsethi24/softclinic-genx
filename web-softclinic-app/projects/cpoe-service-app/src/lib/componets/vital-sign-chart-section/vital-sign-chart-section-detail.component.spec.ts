import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { VitalSignChartSectionDetailComponent } from './vital-sign-chart-section-detail.component';

describe('VitalSignChartSectionDetailComponent', () => {
  let component: VitalSignChartSectionDetailComponent;
  let fixture: ComponentFixture<VitalSignChartSectionDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ VitalSignChartSectionDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(VitalSignChartSectionDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
