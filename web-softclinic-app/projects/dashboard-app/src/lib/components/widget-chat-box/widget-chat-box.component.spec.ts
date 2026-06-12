import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { WidgetChatBoxComponent } from './widget-chat-box.component';

describe('WidgetChatBoxComponent', () => {
  let component: WidgetChatBoxComponent;
  let fixture: ComponentFixture<WidgetChatBoxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ WidgetChatBoxComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetChatBoxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
