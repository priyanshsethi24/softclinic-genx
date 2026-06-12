import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdvanceUserRoleComponent } from './advance-user-role.component';

describe('AdvanceUserRoleComponent', () => {
  let component: AdvanceUserRoleComponent;
  let fixture: ComponentFixture<AdvanceUserRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdvanceUserRoleComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AdvanceUserRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
