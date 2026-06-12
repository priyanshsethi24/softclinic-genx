import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationChannelSettingComponent } from './notification-channel-setting.component';

describe('NotificationChannelSettingComponent', () => {
  let component: NotificationChannelSettingComponent;
  let fixture: ComponentFixture<NotificationChannelSettingComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NotificationChannelSettingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotificationChannelSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
