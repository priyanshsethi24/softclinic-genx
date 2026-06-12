import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UserMastersComponent } from './user-masters.component';

describe('UserMastersComponent', () => {
  let component: UserMastersComponent;
  let fixture: ComponentFixture<UserMastersComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UserMastersComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserMastersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
