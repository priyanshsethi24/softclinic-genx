import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { NotificationEmailTableComponent } from './notification-email-table.component';

describe('NotificationEmailTableComponent', () => {
  let component: NotificationEmailTableComponent;
  let fixture: ComponentFixture<NotificationEmailTableComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ NotificationEmailTableComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NotificationEmailTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
