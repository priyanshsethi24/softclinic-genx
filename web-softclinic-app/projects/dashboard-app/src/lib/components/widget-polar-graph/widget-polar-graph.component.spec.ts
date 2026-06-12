import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WidgetPolarGraphComponent } from './widget-polar-graph.component';

describe('WidgetPolarGraphComponent', () => {
  let component: WidgetPolarGraphComponent;
  let fixture: ComponentFixture<WidgetPolarGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WidgetPolarGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetPolarGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
