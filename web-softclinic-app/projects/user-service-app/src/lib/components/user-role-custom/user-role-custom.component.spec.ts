import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserRoleCustomComponent } from './user-role-custom.component';

describe('UserRoleCustomComponent', () => {
  let component: UserRoleCustomComponent;
  let fixture: ComponentFixture<UserRoleCustomComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserRoleCustomComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserRoleCustomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
