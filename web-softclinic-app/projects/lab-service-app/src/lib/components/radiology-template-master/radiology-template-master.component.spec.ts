import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadiologyTemplateMasterComponent } from './radiology-template-master.component';

describe('RadiologyTemplateMasterComponent', () => {
  let component: RadiologyTemplateMasterComponent;
  let fixture: ComponentFixture<RadiologyTemplateMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RadiologyTemplateMasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RadiologyTemplateMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
