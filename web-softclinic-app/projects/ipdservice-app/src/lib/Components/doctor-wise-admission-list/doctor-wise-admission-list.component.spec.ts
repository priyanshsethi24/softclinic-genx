import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DoctorWiseAdmissionListComponent } from './doctor-wise-admission-list.component';

describe('DoctorWiseAdmissionListComponent', () => {
  let component: DoctorWiseAdmissionListComponent;
  let fixture: ComponentFixture<DoctorWiseAdmissionListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DoctorWiseAdmissionListComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DoctorWiseAdmissionListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
