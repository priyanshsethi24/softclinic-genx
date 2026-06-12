import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyTemplateServiceDetailComponent } from './radiology-template-service-detail.component';

describe('RadiologyTemplateServiceDetailComponent', () => {
  let component: RadiologyTemplateServiceDetailComponent;
  let fixture: ComponentFixture<RadiologyTemplateServiceDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RadiologyTemplateServiceDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyTemplateServiceDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
