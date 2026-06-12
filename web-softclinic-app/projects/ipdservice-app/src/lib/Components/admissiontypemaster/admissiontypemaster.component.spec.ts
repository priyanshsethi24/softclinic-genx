import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissiontypemasterComponent } from './admissiontypemaster.component';

describe('AdmissiontypemasterComponent', () => {
  let component: AdmissiontypemasterComponent;
  let fixture: ComponentFixture<AdmissiontypemasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissiontypemasterComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissiontypemasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
