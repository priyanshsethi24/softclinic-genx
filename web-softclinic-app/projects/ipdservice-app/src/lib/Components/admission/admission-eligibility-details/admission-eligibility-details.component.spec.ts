import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionEligibilityDetailsComponent } from './admission-eligibility-details.component';

describe('AdmissionEligibilityDetailsComponent', () => {
  let component: AdmissionEligibilityDetailsComponent;
  let fixture: ComponentFixture<AdmissionEligibilityDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionEligibilityDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionEligibilityDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
