import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientinfoSearchComponent } from './patientinfo-search.component';

describe('PatientinfoSearchComponent', () => {
  let component: PatientinfoSearchComponent;
  let fixture: ComponentFixture<PatientinfoSearchComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PatientinfoSearchComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PatientinfoSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
