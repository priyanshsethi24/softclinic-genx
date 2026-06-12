import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyTemplateServiceLinkComponent } from './radiology-template-service-link.component';

describe('RadiologyTemplateServiceLinkComponent', () => {
  let component: RadiologyTemplateServiceLinkComponent;
  let fixture: ComponentFixture<RadiologyTemplateServiceLinkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RadiologyTemplateServiceLinkComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyTemplateServiceLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
