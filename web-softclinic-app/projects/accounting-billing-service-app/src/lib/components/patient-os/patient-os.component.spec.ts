import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientOsComponent } from './patient-os.component';

describe('PatientOsComponent', () => {
  let component: PatientOsComponent;
  let fixture: ComponentFixture<PatientOsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PatientOsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientOsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
