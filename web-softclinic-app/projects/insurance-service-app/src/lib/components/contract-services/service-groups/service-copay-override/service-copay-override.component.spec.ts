import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceCoPayOverrideComponent } from './service-copay-override.component';

describe('ServiceCoPayOverrideComponent', () => {
  let component: ServiceCoPayOverrideComponent;
  let fixture: ComponentFixture<ServiceCoPayOverrideComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ServiceCoPayOverrideComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceCoPayOverrideComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
