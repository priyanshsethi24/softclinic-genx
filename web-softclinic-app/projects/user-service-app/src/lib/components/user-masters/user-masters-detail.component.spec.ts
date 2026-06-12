import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UserMastersDetailComponent } from './user-masters-detail.component';

describe('UserMastersDetailComponent', () => {
  let component: UserMastersDetailComponent;
  let fixture: ComponentFixture<UserMastersDetailComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ UserMastersDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserMastersDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
