import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionDischargeDetailsComponent } from './admission-discharge-details.component';

describe('AdmissionDischargeDetailsComponent', () => {
  let component: AdmissionDischargeDetailsComponent;
  let fixture: ComponentFixture<AdmissionDischargeDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionDischargeDetailsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionDischargeDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
