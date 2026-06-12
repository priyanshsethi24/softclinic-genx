import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmissionPackageComponent } from './admission-package.component';

describe('AdmissionPackageComponent', () => {
  let component: AdmissionPackageComponent;
  let fixture: ComponentFixture<AdmissionPackageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmissionPackageComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdmissionPackageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
