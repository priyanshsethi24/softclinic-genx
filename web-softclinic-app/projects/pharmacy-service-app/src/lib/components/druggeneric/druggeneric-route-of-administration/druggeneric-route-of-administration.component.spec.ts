import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DruggenericRouteOfAdministrationComponent } from './druggeneric-route-of-administration.component';

describe('DruggenericRouteOfAdministrationComponent', () => {
  let component: DruggenericRouteOfAdministrationComponent;
  let fixture: ComponentFixture<DruggenericRouteOfAdministrationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DruggenericRouteOfAdministrationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DruggenericRouteOfAdministrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
