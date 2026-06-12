import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WidgetColumnGraphComponent } from './widget-column-graph.component';

describe('WidgetColumnGraphComponent', () => {
  let component: WidgetColumnGraphComponent;
  let fixture: ComponentFixture<WidgetColumnGraphComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WidgetColumnGraphComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetColumnGraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
