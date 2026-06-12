import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceAmountAuthorizationComponent } from './service-amount-authorization.component';

describe('ServiceAmountAuthorizationComponent', () => {
  let component: ServiceAmountAuthorizationComponent;
  let fixture: ComponentFixture<ServiceAmountAuthorizationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ServiceAmountAuthorizationComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServiceAmountAuthorizationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
