import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicableVisitTypeMastersComponent } from './applicable-visit-type-masters.component';

describe('ApplicableVisitTypeMastersComponent', () => {
  let component: ApplicableVisitTypeMastersComponent;
  let fixture: ComponentFixture<ApplicableVisitTypeMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ApplicableVisitTypeMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicableVisitTypeMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
