import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserssDetailComponent } from './userss-detail.component';

describe('UserssDetailComponent', () => {
  let component: UserssDetailComponent;
  let fixture: ComponentFixture<UserssDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserssDetailComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UserssDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
