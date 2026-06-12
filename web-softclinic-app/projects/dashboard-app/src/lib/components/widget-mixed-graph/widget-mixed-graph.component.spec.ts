import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WidgetMixedGraphComponent } from './widget-mixed-graph.component';

describe('WidgetMixedGraphComponent', () => {
  let component: WidgetMixedGraphComponent;
  let fixture: ComponentFixture<WidgetMixedGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WidgetMixedGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetMixedGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
