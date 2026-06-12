import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServicePreAuthDefComponent } from './service-preauth-def.component';

describe('ServicePreAuthDefComponent', () => {
  let component: ServicePreAuthDefComponent;
  let fixture: ComponentFixture<ServicePreAuthDefComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ServicePreAuthDefComponent]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ServicePreAuthDefComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
