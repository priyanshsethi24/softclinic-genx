import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplicableVisitTypeMastersDetailComponent } from './applicable-visit-type-masters-detail.component';

describe('ApplicableVisitTypeMastersDetailComponent', () => {
  let component: ApplicableVisitTypeMastersDetailComponent;
  let fixture: ComponentFixture<ApplicableVisitTypeMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ ApplicableVisitTypeMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ApplicableVisitTypeMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
