import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionConsultantComponent } from './admission-consultant.component';

describe('AdmissionConsultantComponent', () => {
  let component: AdmissionConsultantComponent;
  let fixture: ComponentFixture<AdmissionConsultantComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionConsultantComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionConsultantComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
