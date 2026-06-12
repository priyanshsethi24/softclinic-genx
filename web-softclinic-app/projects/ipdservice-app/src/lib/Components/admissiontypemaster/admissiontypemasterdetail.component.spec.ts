import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissiontypemasterdetailComponent } from './admissiontypemasterdetail.component';

describe('AdmissiontypemasterdetailComponent', () => {
  let component: AdmissiontypemasterdetailComponent;
  let fixture: ComponentFixture<AdmissiontypemasterdetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissiontypemasterdetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissiontypemasterdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
