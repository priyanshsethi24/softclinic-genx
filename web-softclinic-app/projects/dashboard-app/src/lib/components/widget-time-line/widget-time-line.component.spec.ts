import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WidgetTimeLineComponent } from './widget-time-line.component';

describe('WidgetTimeLineComponent', () => {
  let component: WidgetTimeLineComponent;
  let fixture: ComponentFixture<WidgetTimeLineComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WidgetTimeLineComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetTimeLineComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
