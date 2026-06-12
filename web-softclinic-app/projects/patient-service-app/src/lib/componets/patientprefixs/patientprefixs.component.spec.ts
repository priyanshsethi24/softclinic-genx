import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientprefixsComponent } from './patientprefixs.component';

describe('PatientprefixsComponent', () => {
  let component: PatientprefixsComponent;
  let fixture: ComponentFixture<PatientprefixsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientprefixsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientprefixsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
