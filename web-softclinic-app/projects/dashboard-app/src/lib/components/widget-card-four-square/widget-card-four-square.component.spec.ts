import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WidgetCardFourSquareComponent } from './widget-card-four-square.component';

describe('WidgetCardFourSquareComponent', () => {
  let component: WidgetCardFourSquareComponent;
  let fixture: ComponentFixture<WidgetCardFourSquareComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WidgetCardFourSquareComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetCardFourSquareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
