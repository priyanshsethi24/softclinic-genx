import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WidgetLineGraphComponent } from './widget-line-graph.component';

describe('WidgetLineGraphComponent', () => {
  let component: WidgetLineGraphComponent;
  let fixture: ComponentFixture<WidgetLineGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WidgetLineGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetLineGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
