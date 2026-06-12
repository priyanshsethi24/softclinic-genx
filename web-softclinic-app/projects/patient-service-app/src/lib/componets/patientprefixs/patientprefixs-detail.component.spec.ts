import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientprefixsDetailComponent } from './patientprefixs-detail.component';

describe('PatientprefixsDetailComponent', () => {
  let component: PatientprefixsDetailComponent;
  let fixture: ComponentFixture<PatientprefixsDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientprefixsDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientprefixsDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
