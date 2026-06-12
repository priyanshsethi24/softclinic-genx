import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { RouteofadministrationComponent } from './routeofadministration.component';

describe('RouteofadministrationComponent', () => {
  let component: RouteofadministrationComponent;
  let fixture: ComponentFixture<RouteofadministrationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ RouteofadministrationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RouteofadministrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
