import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RouteofadministrationDetailComponent } from './routeofadministration-detail.component';

describe('RouteofadministrationDetailComponent', () => {
  let component: RouteofadministrationDetailComponent;
  let fixture: ComponentFixture<RouteofadministrationDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RouteofadministrationDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RouteofadministrationDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
