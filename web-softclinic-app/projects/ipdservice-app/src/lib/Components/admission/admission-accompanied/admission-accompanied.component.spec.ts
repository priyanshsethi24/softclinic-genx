import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionAccompaniedComponent } from './admission-accompanied.component';

describe('AdmissionAccompaniedComponent', () => {
  let component: AdmissionAccompaniedComponent;
  let fixture: ComponentFixture<AdmissionAccompaniedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionAccompaniedComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionAccompaniedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
