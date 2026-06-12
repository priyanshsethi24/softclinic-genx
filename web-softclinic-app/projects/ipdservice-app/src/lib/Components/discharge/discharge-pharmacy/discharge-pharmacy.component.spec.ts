import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DischargePharmacyComponent } from './discharge-pharmacy.component';

describe('DischargePharmacyComponent', () => {
  let component: DischargePharmacyComponent;
  let fixture: ComponentFixture<DischargePharmacyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DischargePharmacyComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DischargePharmacyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
