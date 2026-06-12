import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WidgetPieGraphComponent } from './widget-pie-graph.component';

describe('WidgetPieGraphComponent', () => {
  let component: WidgetPieGraphComponent;
  let fixture: ComponentFixture<WidgetPieGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WidgetPieGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetPieGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
