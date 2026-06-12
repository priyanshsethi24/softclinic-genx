import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRoleDetailCustomComponent } from './user-role-detail-custom.component';

describe('UserRoleDetailCustomComponent', () => {
  let component: UserRoleDetailCustomComponent;
  let fixture: ComponentFixture<UserRoleDetailCustomComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserRoleDetailCustomComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserRoleDetailCustomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
