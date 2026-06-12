import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacyAnalyticsModalComponent } from './pharmacy-analytics-modal.component';

describe('PharmacyAnalyticsModalComponent', () => {
  let component: PharmacyAnalyticsModalComponent;
  let fixture: ComponentFixture<PharmacyAnalyticsModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PharmacyAnalyticsModalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PharmacyAnalyticsModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
