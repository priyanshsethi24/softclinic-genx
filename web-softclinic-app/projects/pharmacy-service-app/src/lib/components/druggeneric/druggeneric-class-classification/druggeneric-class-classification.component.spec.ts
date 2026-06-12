import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DruggenericClassClassificationComponent } from './druggeneric-class-classification.component';

describe('DruggenericClassClassificationComponent', () => {
  let component: DruggenericClassClassificationComponent;
  let fixture: ComponentFixture<DruggenericClassClassificationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DruggenericClassClassificationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DruggenericClassClassificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
