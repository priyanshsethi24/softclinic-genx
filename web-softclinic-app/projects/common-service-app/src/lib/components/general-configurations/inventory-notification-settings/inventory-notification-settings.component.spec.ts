import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventoryNotificationSettingsComponent } from './inventory-notification-settings.component';

describe('InventoryNotificationSettingsComponent', () => {
  let component: InventoryNotificationSettingsComponent;
  let fixture: ComponentFixture<InventoryNotificationSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InventoryNotificationSettingsComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InventoryNotificationSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
