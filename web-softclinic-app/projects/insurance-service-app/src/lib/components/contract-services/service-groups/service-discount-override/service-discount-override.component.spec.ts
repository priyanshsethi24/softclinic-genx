import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceDiscountOverrideComponent } from './service-discount-override.component';

describe('ServiceDiscountOverrideComponent', () => {
  let component: ServiceDiscountOverrideComponent;
  let fixture: ComponentFixture<ServiceDiscountOverrideComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ServiceDiscountOverrideComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceDiscountOverrideComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
