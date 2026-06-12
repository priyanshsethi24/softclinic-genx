import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyTemplateCreateComponent } from './radiology-template-create.component';

describe('RadiologyTemplateCreateComponent', () => {
  let component: RadiologyTemplateCreateComponent;
  let fixture: ComponentFixture<RadiologyTemplateCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RadiologyTemplateCreateComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyTemplateCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
