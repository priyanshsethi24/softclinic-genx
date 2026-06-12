import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrugRouteofadministraionDetailComponent } from './drug-routeofadministraion-detail.component';

describe('DrugRouteofadministraionDetailComponent', () => {
  let component: DrugRouteofadministraionDetailComponent;
  let fixture: ComponentFixture<DrugRouteofadministraionDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrugRouteofadministraionDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrugRouteofadministraionDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
