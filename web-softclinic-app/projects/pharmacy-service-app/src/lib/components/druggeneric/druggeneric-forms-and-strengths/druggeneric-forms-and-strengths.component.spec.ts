import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DruggenericFormsAndStrengthsComponent } from './druggeneric-forms-and-strengths.component';

describe('DruggenericFormsAndStrengthsComponent', () => {
  let component: DruggenericFormsAndStrengthsComponent;
  let fixture: ComponentFixture<DruggenericFormsAndStrengthsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DruggenericFormsAndStrengthsComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DruggenericFormsAndStrengthsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
